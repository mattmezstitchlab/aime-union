import supabase from './db-client.js';
import { randomUUID } from 'node:crypto';
import { owner, invalid, failed, plannerData, readWedding, updateFields } from '../server/helpers.js';
import { protectGuest, protectWedding, unlockWedding } from '../server/privacy.js';
import { initialDraft, snapshot } from '../shared/site.js';

// Each planning space has its own unguessable organizer key. The initial example
// is copied, never modified, so no two couples share private planning records.
const templateId = 'modele-cadence';
let template;
async function findWedding(id) {
  if (template) return readWedding(supabase, id);
  const { data, error } = await supabase.from('cadence_weddings')
    .select('*, cadence_guests(*)').in('id', [id, templateId]);
  if (error) throw error;
  template = data.find(row => row.id === templateId);
  return data.find(row => row.id === id);
}

async function initialize(space, start) {
  const key = space.id;
  if (!template) throw new Error('Modèle indisponible');
  // A couple starting their own wedding keeps the layout, not the example records.
  const { details, settings, moments, planning, cadence_guests } = start ? {
    ...initialDraft(template, start.details, start.time, randomUUID()),
    planning: { cap:0, expenses:[], tasks:[], vendors:[] }, cadence_guests:[]
  } : template;
  const row = protectWedding({ id:key, details, settings, moments, planning, revision:1 }, space);
  const { data, error } = await supabase.from('cadence_weddings').insert(row).select('*').single();
  if (error?.code === '23505') return readWedding(supabase, key);
  if (error) throw error;
  data.cadence_guests = [];
  if (cadence_guests.length) {
    const guests = cadence_guests.map(g => {
      const id = randomUUID();
      return protectGuest({...g, wedding_id:key, id}, space, id);
    });
    const { data: created, error: guestError } = await supabase.from('cadence_guests').insert(guests).select('*');
    if (guestError) {
      await supabase.from('cadence_weddings').delete().eq('id', key);
      throw guestError;
    }
    data.cadence_guests = created;
  }
  return data;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    const space = owner(req);
    if (!space) return res.status(401).json({ error: 'Accès organisateur requis.' });
    const row = await findWedding(space.id);
    if (req.method === 'GET') {
      const wedding = unlockWedding(row || await initialize(space), space);
      return res.status(200).json(plannerData(wedding, space, template));
    }
    if (req.method === 'POST' && req.body?.action === 'create') {
      if (row) return res.status(409).json({error:'Cet espace existe déjà.'});
      const details = updateFields({details:req.body.details})?.details;
      const time = req.body.time || '';
      if (!details?.first || !details.second || !details.date || typeof time !== 'string' || (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) return invalid(res);
      const created = await initialize(space, { details, time });
      return res.status(201).json({ revision:created.revision });
    }
    if (!row) return res.status(404).json({error:'Espace introuvable.'});
    const current = unlockWedding(row, space);
    const body = req.body || {};
    const revision = current.revision;
    let update;
    if (req.method === 'PUT') {
      update = updateFields(body, current.settings);
      if (!update) return invalid(res);
    } else if (req.method === 'POST') {
      if (body.action !== 'publish') return invalid(res);
      if (!current.cadence_guests.length) return invalid(res,'Ajoutez un invité avant de publier le mini-site.');
      update = { published:snapshot(current), published_at:new Date().toISOString() };
    } else if (req.method === 'DELETE') {
      update = { published:null, published_at:null };
    } else return res.status(405).json({ error:'Méthode non autorisée.' });
    const conflict = () => res.status(409).json({ error: 'Le mariage a été modifié ailleurs. Actualisez la page avant de réessayer.' });
    if (revision !== body.revision) return conflict();
    const {data, error} = await supabase.from('cadence_weddings').update(protectWedding({...update, revision:revision+1}, space)).eq('id', space.id).eq('revision', revision).select('revision,published_at').maybeSingle();
    if (error) throw error;
    if (!data) return conflict();
    return res.status(200).json(data);
  } catch(err) { return failed(res, err); }
}

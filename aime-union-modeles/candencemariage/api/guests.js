import supabase from './db-client.js';
import { randomUUID } from 'node:crypto';
import { owner, invalid, failed, clean, uuid } from '../server/helpers.js';
import { protectGuest, unlockGuest } from '../server/privacy.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    const space = owner(req);
    if (!space) return res.status(401).json({error:'Accès organisateur requis.'});
    const key = space.id;
    if (req.method === 'GET') {
      const {data, error} = await supabase.from('cadence_guests').select('*').eq('wedding_id',key).order('name');
      if (error) throw error;
      return res.status(200).json(data.map(g => unlockGuest(g,space)).sort((a,b)=>a.name.localeCompare(b.name, 'fr')));
    }
    const g = req.body || {};
    if (req.method === 'DELETE') {
      if (!uuid(g.id)) return invalid(res);
      const {error} = await supabase.from('cadence_guests').delete().eq('wedding_id',key).eq('id',g.id);
      if (error) throw error;
      return res.status(200).json({ok:true});
    }
    if (req.method === 'POST' || req.method === 'PUT') {
      const a = g.access;
      if (!clean(g.name) || !['yes','no','pending'].includes(g.status) || !a || !Array.isArray(a.moments) || !a.moments.every(id => typeof id==='string' && id.length<=60)) return invalid(res);
      const row = {
        name:clean(g.name,100), email:clean(g.email,180), phone:clean(g.phone,60),
        access:{ all:!!a.all, moments:a.all ? [] : a.moments, welcome:!!a.welcome, dress:!!a.dress, transport:!!a.transport, lodging:!!a.lodging, music:!!a.music },
        status:g.status, diet:clean(g.diet,500), song:clean(g.song,200)
      };
      if(g.status==='pending')row.responded_at=null;
      if(g.extra && g.status!=='pending'){
        row.extra={message:clean(g.extra.message,500)};
        if(g.status==='yes')for(const k of ['adults','kids','brunch'])if(['number','boolean'].includes(typeof g.extra[k]))row.extra[k]=g.extra[k];
      }
      if (req.method === 'POST') {
        const id = randomUUID();
        const {data,error} = await supabase.from('cadence_guests').insert(protectGuest({ ...row, wedding_id:key, id },space,id)).select('*').single();
        if (error) throw error;
        return res.status(201).json(unlockGuest(data,space));
      }
      if (!uuid(g.id)) return invalid(res);
      let query = supabase.from('cadence_guests').update(protectGuest(row,space,g.id)).eq('id',g.id).eq('wedding_id',key);
      query = g.responded_at ? query.eq('responded_at',g.responded_at) : query.is('responded_at',null);
      const {data,error} = await query.select('*').maybeSingle();
      if (error) throw error;
      if (!data) return res.status(409).json({error:'Une réponse a changé. Fermez puis rouvrez cette fiche.'});
      return res.status(200).json(unlockGuest(data,space));
    }
    return res.status(405).json({error:'Méthode non autorisée.'});
  } catch(err) { return failed(res,err); }
}

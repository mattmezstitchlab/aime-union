import { HttpError, requireOwner, requireUser } from './_permissions.js';
import { getServiceSupabase } from './_supabase.js';
import { PROVIDER_CATEGORIES, MISSION_STATUSES } from './_categories.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

async function resolveWeddingId(db, query) {
  if (query && query.wedding && /^\d+$/.test(String(query.wedding))) return Number(query.wedding);
  const slug = query && query.wedding ? String(query.wedding) : null;
  if (!slug) throw new HttpError(400, 'Mariage manquant.');
  const { data } = await db.from('weddings').select('id').eq('slug', slug).limit(1);
  if (!data || !data[0]) throw new HttpError(404, 'Mariage introuvable.');
  return data[0].id;
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { user, db } = await requireUser(req);
    const body = req.body || {};

    if (req.method === 'GET') {
      const weddingId = await resolveWeddingId(db, req.query);
      await requireOwner(db, weddingId, user.id);

      const [members, missions, schedule, budget, documents, messages, wedding] = await Promise.all([
        db.from('members').select('*').eq('wedding_id', weddingId).order('id'),
        db.from('provider_missions').select('*').eq('wedding_id', weddingId).order('id'),
        db.from('schedule_items').select('*').eq('wedding_id', weddingId).order('sort_order'),
        db.from('budget_items').select('*').eq('wedding_id', weddingId).order('id'),
        db.from('documents').select('*').eq('wedding_id', weddingId).order('id'),
        db.from('wedding_messages').select('*').eq('wedding_id', weddingId).order('created_at', { ascending: false }),
        db.from('weddings').select('*').eq('id', weddingId).limit(1),
      ]);

      if([members,missions,schedule,budget,documents,messages,wedding].some(x=>x.error))throw new HttpError(503,'Impossible de charger l’équipe.');
      return res.status(200).json({
        wedding: wedding.data && wedding.data[0],
        members: (members.data || []).map(({invite_token,...member})=>member),
        missions: missions.data || [],
        schedule: schedule.data || [],
        budget: budget.data || [],
        documents: documents.data || [],
        messages: messages.data || [],
        categories: PROVIDER_CATEGORIES,
        statuses: MISSION_STATUSES,
      });
    }

    const action = String(body.action || '');

    if (req.method === 'POST') {
      const weddingId = Number(body.wedding_id);
      if (!weddingId) throw new HttpError(400, 'Mariage manquant.');
      await requireOwner(db, weddingId, user.id);

      if (['invite-provider','invite-spouse'].includes(action)) throw new HttpError(503,'Les invitations ne sont pas encore activées.');

      if (action === 'member') {
        const id = Number(body.id);
        const patch = body.patch || {};
        const allowed = ['name', 'company', 'phone', 'provider_category'];
        const clean = {};
        allowed.forEach((key) => {
          if (patch[key] !== undefined) clean[key] = patch[key];
        });
        clean.updated_at = new Date().toISOString();
        const { data, error } = await db
          .from('members')
          .update(clean)
          .eq('id', id)
          .eq('wedding_id', weddingId)
          .select();
        if (error) throw error;
        if (!data || !data.length) throw new HttpError(404, 'Membre introuvable.');
        return res.status(200).json(data[0]);
      }

      if (action === 'mission') {
        const id = Number(body.id);
        const patch = body.patch || {};
        const allowed = ['status', 'title', 'description', 'schedule_item_id', 'location', 'starts_at', 'ends_at', 'fee', 'notes', 'documents'];
        const clean = {};
        allowed.forEach((key) => {
          if (patch[key] !== undefined) clean[key] = patch[key];
        });
        clean.updated_at = new Date().toISOString();
        const { data, error } = await db
          .from('provider_missions')
          .update(clean)
          .eq('id', id)
          .eq('wedding_id', weddingId)
          .select();
        if (error) throw error;
        if (!data || !data.length) throw new HttpError(404, 'Mission introuvable.');
        return res.status(200).json(data[0]);
      }

      throw new HttpError(400, 'Action inconnue.');
    }

    if (req.method === 'DELETE') {
      const weddingId = Number(body.wedding_id);
      await requireOwner(db, weddingId, user.id);
      const id = Number(body.id);

      if (body.resource === 'member') {
        const { data, error } = await db
          .from('members')
          .update({ status: 'revoked', updated_at: new Date().toISOString() })
          .eq('id', id)
          .eq('wedding_id', weddingId)
          .eq('role', 'provider')
          .select();
        if (error) throw error;
        if (!data || !data.length) throw new HttpError(404, 'Membre introuvable.');
        await db.from('provider_missions').update({ status: 'cancelled' }).eq('member_id', id).eq('wedding_id', weddingId);
        return res.status(200).json({ ok: true });
      }

      if (body.resource === 'mission') {
        const { error } = await db.from('provider_missions').delete().eq('id', id).eq('wedding_id', weddingId);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      throw new HttpError(400, 'Ressource inconnue.');
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error('team API error:', err);
    return res.status(status).json({ error: err.message || 'Erreur serveur' });
  }
}

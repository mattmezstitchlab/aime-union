import { HttpError, requireUser } from './_permissions.js';
import {createHash} from 'node:crypto';
import { PROVIDER_CATEGORIES, MISSION_STATUSES } from './_categories.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const body = req.body || {};

    /* --------------------- lecture publique d’un profil ---------------------- */
    if (req.method === 'GET' && req.query && req.query.slug) throw new HttpError(404,'Profil public indisponible.');

    const { user, db } = await requireUser(req);

    /* ------------------------------- lecture -------------------------------- */
    if (req.method === 'GET') {
      const { data: profileRows,error:profileError } = await db
        .from('providers')
        .select('*')
        .eq('user_id', user.id)
        .limit(1);
      if(profileError)throw new HttpError(503,'Impossible de charger le profil.');
      const profile = profileRows && profileRows[0] ? profileRows[0] : null;

      const { data: memberships } = await db
        .from('members')
        .select('*')
        .eq('user_id', user.id)
        .neq('status', 'revoked');

      const weddingIds = (memberships || []).map((m) => m.wedding_id);
      const { data: weddings } = weddingIds.length
        ? await db
            .from('weddings')
            .select('id, slug, title, wedding_date, venue, city, published')
            .in('id', weddingIds)
        : { data: [] };

      // Missions : uniquement celles qui me sont confiées.
      const { data: missions } = weddingIds.length
        ? await db.from('provider_missions').select('*').in('wedding_id', weddingIds)
        : { data: [] };
      const mine = (missions || []).filter(
        (mission) =>
          mission.provider_user_id === user.id ||
          (memberships || []).some(
            (m) => m.wedding_id === mission.wedding_id && m.id === mission.member_id && m.user_id === user.id,
          ),
      );

      // Legacy invitation tokens are not returned; the invitation workflow is closed.
      const requests=[];

      const { data: documents } = weddingIds.length
        ? await db.from('documents').select('*').in('wedding_id', weddingIds)
        : { data: [] };
      const visibleDocuments = (documents || []).filter(
        (document) =>
          document.visibility === 'provider' ||
          document.visibility === 'public' ||
          document.provider_user_id === user.id,
      );

      const { data: messages } = weddingIds.length
        ? await db.from('wedding_messages').select('*').in('wedding_id', weddingIds).eq('visibility', 'providers')
        : { data: [] };

      const { data: schedule } = weddingIds.length
        ? await db.from('schedule_items').select('*').in('wedding_id', weddingIds)
        : { data: [] };

      return res.status(200).json({
        profile,
        memberships: memberships || [],
        weddings: weddings || [],
        missions: mine,
        requests: requests || [],
        documents: visibleDocuments,
        messages: messages || [],
        schedule: schedule || [],
        categories: PROVIDER_CATEGORIES,
        statuses: MISSION_STATUSES,
      });
    }

    /* ------------------------------ écriture ------------------------------- */
    if (req.method === 'POST') {
      const action = String(body.action || '');

      if (['accept-invite','decline-invite'].includes(action)) throw new HttpError(503,'Les invitations ne sont pas encore activées.');

      if(action==='create-profile'){
        const name=typeof body.business_name==='string'?body.business_name.trim():'';
        if(!name||name.length>160)throw new HttpError(400,'Nom de l’activité requis (160 caractères maximum).');
        const category=String(body.category||'autre');
        if(!PROVIDER_CATEGORIES.some(c=>c.id===category))throw new HttpError(400,'Catégorie inconnue.');
        const existing=await db.from('providers').select('id').eq('user_id',user.id).limit(1);
        if(existing.error)throw new HttpError(503,'Profil indisponible.');
        if(existing.data?.length)throw new HttpError(409,'Un profil existe déjà. Rechargez votre atelier.');
        // Deterministic unique slug makes concurrent creation through this endpoint conflict.
        const slug='profil-'+createHash('sha256').update(user.id).digest('hex').slice(0,32);
        const result=await db.from('providers').insert({user_id:user.id,slug,business_name:name,category,email:user.email||null,phone:null,city:null,bio:'',services:[],portfolio:[],website:null,published:false}).select().single();
        if(result.error?.code==='23505')throw new HttpError(409,'Un profil existe déjà. Rechargez votre atelier.');
        if(result.error||!result.data)throw new HttpError(503,'Création du profil impossible.');
        return res.status(201).json(result.data);
      }

      if (action === 'mission') {
        const id = Number(body.id);
        const { data: rows } = await db.from('provider_missions').select('*').eq('id', id).limit(1);
        const mission = rows && rows[0];
        if (!mission) throw new HttpError(404, 'Mission introuvable.');
        if (mission.provider_user_id !== user.id) {
          throw new HttpError(403, 'Cette mission ne vous est pas confiée.');
        }

        const state = { ...(mission.state || {}) };
        const patch = { updated_at: new Date().toISOString() };

        if (body.status) {
          const allowed = MISSION_STATUSES.map((status) => status.id);
          if (!allowed.includes(body.status)) throw new HttpError(400, 'État inconnu.');
          patch.status = body.status;
        }
        if (body.preparation) {
          state.preparation = String(body.preparation);
        }
        if (body.issue) {
          state.issue = String(body.issue).slice(0, 1000);
          state.issue_at = new Date().toISOString();
          if (!body.status) patch.status = 'discussing';
        }
        if (body.proposal) {
          state.proposal = body.proposal;
          state.proposal_at = new Date().toISOString();
          if (!body.status) patch.status = 'discussing';
        }
        if (body.acknowledge) {
          state.acknowledged_at = new Date().toISOString();
        }
        patch.state = state;

        const { data, error } = await db
          .from('provider_missions')
          .update(patch)
          .eq('id', id)
          .eq('provider_user_id', user.id)
          .select();
        if (error) throw error;
        return res.status(200).json(data && data[0]);
      }

      if (action === 'save-profile') {
        const patch = body.profile || {};
        const allowed = ['business_name', 'category', 'phone', 'city', 'bio', 'services', 'portfolio', 'website', 'published'];
        const clean = {};
        allowed.forEach((key) => {
          if (patch[key] !== undefined) clean[key] = patch[key];
        });
        if(clean.published===true)throw new HttpError(409,'Publication publique non activée.');
        const { data: rows } = await db.from('providers').select('*').eq('user_id', user.id).limit(1);
        if (!rows || !rows[0]) throw new HttpError(404, 'Profil professionnel introuvable.');
        const { data, error } = await db
          .from('providers')
          .update(clean)
          .eq('id', rows[0].id)
          .eq('user_id', user.id)
          .select();
        if (error) throw error;
        return res.status(200).json(data && data[0]);
      }

      throw new HttpError(400, 'Action inconnue.');
    }

    if (req.method === 'PUT') {
      const patch = body.profile || {};
      const allowed = ['business_name', 'category', 'phone', 'city', 'bio', 'services', 'portfolio', 'website', 'published'];
      const clean = {};
      allowed.forEach((key) => {
        if (patch[key] !== undefined) clean[key] = patch[key];
      });
      if(clean.published===true)throw new HttpError(409,'Publication publique non activée.');
      const { data: rows } = await db.from('providers').select('*').eq('user_id', user.id).limit(1);
      if (!rows || !rows[0]) throw new HttpError(404, 'Profil professionnel introuvable.');
      const { data, error } = await db
        .from('providers')
        .update(clean)
        .eq('id', rows[0].id)
        .eq('user_id', user.id)
        .select();
      if (error) throw error;
      return res.status(200).json(data && data[0]);
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error('provider API error:', err);
    return res.status(status).json({ error: err.message || 'Erreur serveur' });
  }
}

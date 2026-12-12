import { HttpError, requireUser } from './_permissions.js';
import { getPublicSupabase } from './_supabase.js';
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
    if (req.method === 'GET' && req.query && req.query.slug) {
      const publicDb = await getPublicSupabase();
      const { data: rows } = await publicDb
        .from('providers')
        .select('business_name, category, city, bio, services, portfolio, website, slug, published')
        .eq('slug', String(req.query.slug))
        .eq('published', true)
        .limit(1);
      const profile = rows && rows[0];
      if (!profile) throw new HttpError(404, 'Ce profil n’existe pas ou n’est pas publié.');
      return res.status(200).json(profile);
    }

    const { user, db } = await requireUser(req);

    /* ------------------------------- lecture -------------------------------- */
    if (req.method === 'GET') {
      const { data: profileRows } = await db
        .from('providers')
        .select('*')
        .eq('user_id', user.id)
        .limit(1);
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

      // Invitations reçues (statut invité, non encore rattachées).
      const { data: requests } = await db
        .from('members')
        .select('id, wedding_id, name, email, company, provider_category, role, status, invite_token, created_at')
        .eq('email', (user.email || '').toLowerCase())
        .eq('status', 'invited')
        .is('user_id', null);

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

      if (action === 'accept-invite') {
        const inviteToken = String(body.token || '').trim();
        if (!inviteToken) throw new HttpError(400, 'Jeton d’invitation manquant.');
        const { data: rows } = await db
          .from('members')
          .select('*')
          .eq('invite_token', inviteToken)
          .eq('status', 'invited')
          .limit(1);
        const member = rows && rows[0];
        if (!member) throw new HttpError(403, 'Cette invitation n’est plus valide.');

        // Invitation personnelle : seule l’adresse du compte connecté peut
        // l’accepter. Sans cela, un jeton deviné suffirait à entrer dans
        // l’espace d’un autre couple.
        const accountEmail = (user.email || '').toLowerCase();
        if (member.email && accountEmail && member.email !== accountEmail) {
          throw new HttpError(403, 'Cette invitation n’est pas adressée à votre compte.');
        }

        const { data: updated, error } = await db
          .from('members')
          .update({ user_id: user.id, status: 'active', updated_at: new Date().toISOString() })
          .eq('id', member.id)
          .select();
        if (error) throw error;

        // Les missions invitées sont rattachées au compte.
        await db
          .from('provider_missions')
          .update({ provider_user_id: user.id, status: 'discussing', updated_at: new Date().toISOString() })
          .eq('member_id', member.id)
          .eq('status', 'invited');

        // Profil professionnel : créé à la demande s'il n'existe pas.
        const { data: profileRows } = await db.from('providers').select('*').eq('user_id', user.id).limit(1);
        if (!profileRows || !profileRows[0]) {
          const businessName = member.company || member.name || (user.email || '').split('@')[0];
          await db.from('providers').insert({
            user_id: user.id,
            slug: `${slugify(businessName)}-${Math.random().toString(36).slice(2, 6)}`,
            business_name: businessName,
            category: member.provider_category || 'autre',
            email: member.email || user.email,
            phone: member.phone || null,
            city: null,
            bio: '',
            services: [],
            portfolio: [],
            website: null,
            published: false,
            created_at: new Date().toISOString(),
          });
        }

        const { data: wedding } = await db
          .from('weddings')
          .select('id, slug, title, wedding_date, venue, city')
          .eq('id', member.wedding_id)
          .limit(1);

        return res.status(200).json({
          member: updated && updated[0],
          wedding: wedding && wedding[0],
        });
      }

      if (action === 'decline-invite') {
        const inviteToken = String(body.token || '').trim();
        const { data, error } = await db
          .from('members')
          .update({ status: 'revoked', updated_at: new Date().toISOString() })
          .eq('invite_token', inviteToken)
          .eq('status', 'invited')
          .select();
        if (error) throw error;
        if (!data || !data.length) throw new HttpError(404, 'Invitation introuvable.');
        return res.status(200).json({ ok: true });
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

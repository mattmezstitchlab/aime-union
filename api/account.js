import { HttpError, requireUser } from './_permissions.js';
import { getServiceSupabase, getPublicSupabase } from './_supabase.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

/**
 * Export et suppression du compte, conformément au RGPD :
 * - export complet au format JSON des données personnelles ;
 * - suppression du compte, de ses accès et des contenus qu’il est seul à porter.
 */
export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { user, db } = await requireUser(req);
    const body = req.body || {};

    if (req.method === 'GET') {
      const { data: memberships } = await db
        .from('members')
        .select('*')
        .eq('user_id', user.id);
      const ownerWeddingIds = (memberships || [])
        .filter((member) => member.role === 'owner')
        .map((member) => member.wedding_id);
      const memberWeddingIds = (memberships || []).map((member) => member.wedding_id);

      const [weddings, providerProfile, missions, documents, messages, media] = await Promise.all([
        ownerWeddingIds.length
          ? db.from('weddings').select('*').in('id', ownerWeddingIds)
          : Promise.resolve({ data: [] }),
        db.from('providers').select('*').eq('user_id', user.id),
        memberWeddingIds.length
          ? db.from('provider_missions').select('*').in('wedding_id', memberWeddingIds)
          : Promise.resolve({ data: [] }),
        memberWeddingIds.length
          ? db.from('documents').select('*').in('wedding_id', memberWeddingIds)
          : Promise.resolve({ data: [] }),
        memberWeddingIds.length
          ? db.from('wedding_messages').select('*').in('wedding_id', memberWeddingIds)
          : Promise.resolve({ data: [] }),
        memberWeddingIds.length
          ? db.from('media').select('id, file_name, mime_type, wedding_id, created_at').in('wedding_id', memberWeddingIds)
          : Promise.resolve({ data: [] }),
      ]);

      const weddingIds = ownerWeddingIds;
      const [sections, guests, tables, schedule, tasks, budget, faqs, inspirations] = await Promise.all([
        weddingIds.length ? db.from('sections').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
        weddingIds.length ? db.from('guests').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
        weddingIds.length ? db.from('guest_tables').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
        weddingIds.length ? db.from('schedule_items').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
        weddingIds.length ? db.from('tasks').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
        weddingIds.length ? db.from('budget_items').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
        weddingIds.length ? db.from('faqs').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
        weddingIds.length ? db.from('inspirations').select('*').in('wedding_id', weddingIds) : Promise.resolve({ data: [] }),
      ]);

      const exportPayload = {
        exported_at: new Date().toISOString(),
        account: {
          id: user.id,
          email: user.email,
          created_at: user.created_at,
          last_sign_in_at: user.last_sign_in_at,
        },
        memberships: memberships || [],
        weddings: weddings.data || [],
        sections: sections.data || [],
        guests: guests.data || [],
        guest_tables: tables.data || [],
        schedule_items: schedule.data || [],
        tasks: tasks.data || [],
        budget_items: budget.data || [],
        faqs: faqs.data || [],
        inspirations: inspirations.data || [],
        provider_profile: providerProfile.data || [],
        missions: missions.data || [],
        documents: documents.data || [],
        wedding_messages: messages.data || [],
        media: media.data || [],
      };

      if (body.action === 'download') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="union-export-${(user.email || 'compte').replace(/[^a-z0-9]/gi, '-')}.json"`,
        );
        return res.status(200).send(JSON.stringify(exportPayload, null, 2));
      }

      return res.status(200).json(exportPayload);
    }

    if (req.method === 'POST') {
      const action = String(body.action || '');

      if (action === 'password-reset') {
        const email = String(body.email || user.email || '').trim();
        if (!email) throw new HttpError(400, 'Adresse e-mail manquante.');
        const publicDb = await getPublicSupabase();
        const { error } = await publicDb.auth.resetPasswordForEmail(email, {
          redirectTo: String(body.redirectTo || ''),
        });
        if (error) throw new HttpError(400, error.message);
        return res.status(200).json({ ok: true, message: 'E-mail de récupération envoyé.' });
      }

      if (action === 'update-email') {
        const service = await getServiceSupabase();
        if (!service) {
          throw new HttpError(503, 'Le changement d’e-mail requiert la clé service role côté serveur.');
        }
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, 'Adresse e-mail invalide.');
        const { error } = await service.auth.admin.updateUserById(user.id, { email });
        if (error) throw new HttpError(400, error.message);
        return res.status(200).json({ ok: true, message: 'Adresse mise à jour, confirmation requise.' });
      }

      if (action === 'delete-account') {
        const service = await getServiceSupabase();
        if (!service) {
          throw new HttpError(503, 'La suppression requiert la clé service role côté serveur.');
        }

        const { data: memberships } = await db.from('members').select('*').eq('user_id', user.id);
        const ownedWeddingIds = (memberships || [])
          .filter((member) => member.role === 'owner')
          .map((member) => member.wedding_id);

        // Un mariage co-piloté est conservé pour l’autre marié(e).
        const soloWeddingIds = [];
        for (const weddingId of ownedWeddingIds) {
          const { data: owners } = await db
            .from('members')
            .select('id')
            .eq('wedding_id', weddingId)
            .eq('role', 'owner')
            .neq('status', 'revoked');
          if (!owners || owners.length <= 1) soloWeddingIds.push(weddingId);
        }

        for (const weddingId of soloWeddingIds) {
          await db.from('sections').delete().eq('wedding_id', weddingId);
          await db.from('guests').delete().eq('wedding_id', weddingId);
          await db.from('guest_tables').delete().eq('wedding_id', weddingId);
          await db.from('schedule_items').delete().eq('wedding_id', weddingId);
          await db.from('tasks').delete().eq('wedding_id', weddingId);
          await db.from('budget_items').delete().eq('wedding_id', weddingId);
          await db.from('faqs').delete().eq('wedding_id', weddingId);
          await db.from('inspirations').delete().eq('wedding_id', weddingId);
          await db.from('documents').delete().eq('wedding_id', weddingId);
          await db.from('wedding_messages').delete().eq('wedding_id', weddingId);
          await db.from('provider_missions').delete().eq('wedding_id', weddingId);
          await db.from('media').delete().eq('wedding_id', weddingId);
          await db.from('members').delete().eq('wedding_id', weddingId);
          await db.from('weddings').delete().eq('id', weddingId);
        }

        // Accès retirés des espaces partagés.
        await db.from('members').update({ status: 'revoked', user_id: null }).eq('user_id', user.id);
        await db.from('providers').delete().eq('user_id', user.id);
        await db.from('wedding_messages').delete().eq('author_user_id', user.id);

        const { error } = await service.auth.admin.deleteUser(user.id);
        if (error) throw new HttpError(400, error.message);

        return res.status(200).json({ ok: true, removedWeddings: soloWeddingIds.length });
      }

      throw new HttpError(400, 'Action inconnue.');
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error('account API error:', err);
    return res.status(status).json({ error: err.message || 'Erreur serveur' });
  }
}

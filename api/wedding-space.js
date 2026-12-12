import { HttpError, requireUser, getMembership } from './_permissions.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

/** Catégories dont la profession nécessite les informations alimentaires. */
const FOOD_CATEGORIES = ['traiteur'];

async function resolveWedding(db, query) {
  const slug = query && query.wedding ? String(query.wedding) : null;
  if (!slug) throw new HttpError(400, 'Mariage manquant.');
  const { data } = await db.from('weddings').select('*').eq('slug', slug).limit(1);
  if (!data || !data[0]) throw new HttpError(404, 'Mariage introuvable.');
  return data[0];
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { user, db } = await requireUser(req);
    const body = req.body || {};

    if (req.method === 'GET') {
      const wedding = await resolveWedding(db, req.query);
      const member = await getMembership(db, wedding.id, user.id);
      // Repli : le créateur du mariage (mariages antérieurs au registre de membres).
      const legacyOwner = !member && wedding.user_id === user.id;
      if ((!member || member.status === 'revoked') && !legacyOwner) {
        throw new HttpError(403, 'Vous ne faites pas partie de cet espace de mariage.');
      }
      const isOwner = legacyOwner || member.role === 'owner';

      const [schedule, missions, members, documents, messages, guests, budget] = await Promise.all([
        db.from('schedule_items').select('*').eq('wedding_id', wedding.id).order('sort_order'),
        db.from('provider_missions').select('*').eq('wedding_id', wedding.id).order('id'),
        db.from('members').select('*').eq('wedding_id', wedding.id),
        db.from('documents').select('*').eq('wedding_id', wedding.id).order('id'),
        db.from('wedding_messages').select('*').eq('wedding_id', wedding.id).order('created_at', { ascending: false }),
        db.from('guests').select('id, name, table_id, meal, allergies, status, party_size').eq('wedding_id', wedding.id),
        db.from('budget_items').select('id, category, label, planned, actual, paid').eq('wedding_id', wedding.id),
      ]);

      if (isOwner) {
        return res.status(200).json({
          role: 'owner',
          wedding: {
            id: wedding.id,
            slug: wedding.slug,
            title: wedding.title,
            wedding_date: wedding.wedding_date,
            venue: wedding.venue,
            address: wedding.address,
            city: wedding.city,
            published: wedding.published,
          },
          schedule: schedule.data || [],
          missions: missions.data || [],
          members: (members.data || []).map((row) => ({
            id: row.id,
            name: row.name,
            role: row.role,
            provider_category: row.provider_category,
            company: row.company,
            status: row.status,
          })),
          documents: documents.data || [],
          messages: messages.data || [],
          guests: guests.data || [],
          budget: budget.data || [],
        });
      }

      /* ------------------- prestataire : périmètre strictement limité ------------------- */
      const myMissions = (missions.data || []).filter((mission) => mission.provider_user_id === user.id);
      const myScheduleIds = myMissions.map((mission) => mission.schedule_item_id).filter(Boolean);
      const visibleSchedule = (schedule.data || []).filter((item) => myScheduleIds.includes(item.id));
      const visibleDocuments = (documents.data || []).filter(
        (document) =>
          document.visibility === 'provider' ||
          document.visibility === 'public' ||
          document.provider_user_id === user.id,
      );
      const visibleMessages = (messages.data || []).filter((message) => message.visibility === 'providers');
      const isFood = FOOD_CATEGORIES.includes(member.provider_category);

      return res.status(200).json({
        role: 'provider',
        wedding: {
          id: wedding.id,
          slug: wedding.slug,
          title: wedding.title,
          wedding_date: wedding.wedding_date,
          venue: wedding.venue,
          address: wedding.address,
          city: wedding.city,
        },
        schedule: visibleSchedule,
        missions: myMissions,
        members: (members.data || [])
          .filter((row) => row.role === 'owner')
          .map((row) => ({ id: row.id, name: row.name, role: row.role, company: row.company })),
        documents: visibleDocuments,
        messages: visibleMessages,
        guests: isFood ? guests.data || [] : [],
        guestCount: (guests.data || []).length,
        budget: [],
        foodAccess: isFood,
      });
    }

    if (req.method === 'POST') {
      const action = String(body.action || '');
      const wedding = await resolveWedding(db, { wedding: body.wedding });
      const member = await getMembership(db, wedding.id, user.id);
      if (!member || member.status === 'revoked') {
        throw new HttpError(403, 'Vous ne faites pas partie de cet espace de mariage.');
      }
      const isOwner = member.role === 'owner';

      if (action === 'document') {
        if (!isOwner) throw new HttpError(403, 'Seuls les mariés déposent des documents.');
        const title = String(body.title || '').trim();
        if (!title) throw new HttpError(400, 'Intitulé du document requis.');
        const visibility = ['team', 'provider', 'public'].includes(body.visibility) ? body.visibility : 'team';
        const { data, error } = await db
          .from('documents')
          .insert({
            wedding_id: wedding.id,
            owner_member_id: member ? member.id : null,
            provider_user_id: body.provider_user_id || null,
            title: title.slice(0, 160),
            kind: String(body.kind || 'autre').slice(0, 40),
            url: String(body.url || '').trim().slice(0, 600) || null,
            visibility,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      if (action === 'document-visibility') {
        if (!isOwner) throw new HttpError(403, 'Seuls les mariés modifient les partages.');
        const visibility = ['team', 'provider', 'public'].includes(body.visibility) ? body.visibility : 'team';
        const { data, error } = await db
          .from('documents')
          .update({ visibility })
          .eq('id', Number(body.id))
          .eq('wedding_id', wedding.id)
          .select();
        if (error) throw error;
        if (!data || !data.length) throw new HttpError(404, 'Document introuvable.');
        return res.status(200).json(data[0]);
      }

      if (action === 'message') {
        const text = String(body.body || '').trim().slice(0, 2000);
        if (!text) throw new HttpError(400, 'Message vide.');
        const visibility = isOwner
          ? ['team', 'providers', 'public'].includes(body.visibility)
            ? body.visibility
            : 'team'
          : 'providers';
        const { data, error } = await db
          .from('wedding_messages')
          .insert({
            wedding_id: wedding.id,
            author_user_id: user.id,
            author_member_id: member ? member.id : null,
            body: text,
            visibility,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      throw new HttpError(400, 'Action inconnue.');
    }

    if (req.method === 'DELETE') {
      const wedding = await resolveWedding(db, { wedding: body.wedding });
      const member = await getMembership(db, wedding.id, user.id);
      if (!member || member.status === 'revoked') throw new HttpError(403, 'Accès refusé.');
      const isOwner = member.role === 'owner';
      const id = Number(body.id);

      if (body.resource === 'document') {
        if (!isOwner) throw new HttpError(403, 'Seuls les mariés suppriment un document.');
        const { error } = await db.from('documents').delete().eq('id', id).eq('wedding_id', wedding.id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      if (body.resource === 'message') {
        const { data: rows } = await db
          .from('wedding_messages')
          .select('id, author_user_id')
          .eq('id', id)
          .eq('wedding_id', wedding.id)
          .limit(1);
        const target = rows && rows[0];
        if (!target) throw new HttpError(404, 'Message introuvable.');
        if (!isOwner && target.author_user_id !== user.id) {
          throw new HttpError(403, 'Vous ne pouvez supprimer que vos propres messages.');
        }
        const { error } = await db.from('wedding_messages').delete().eq('id', id).eq('wedding_id', wedding.id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      throw new HttpError(400, 'Ressource inconnue.');
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error('wedding-space API error:', err);
    return res.status(status).json({ error: err.message || 'Erreur serveur' });
  }
}

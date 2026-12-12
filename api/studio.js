import { getScopedSupabase } from './_supabase.js';

let db = null;

const RESOURCE_TABLES = {
  sections: 'sections',
  guests: 'guests',
  tables: 'guest_tables',
  schedule: 'schedule_items',
  tasks: 'tasks',
  budget: 'budget_items',
  faqs: 'faqs',
  inspirations: 'inspirations',
  messages: 'messages',
};

const RESOURCE_ORDER = {
  sections: ['sort_order', true],
  guests: ['name', true],
  tables: ['sort_order', true],
  schedule: ['sort_order', true],
  tasks: ['id', true],
  budget: ['id', true],
  faqs: ['sort_order', true],
  inspirations: ['created_at', false],
  messages: ['created_at', false],
};

export const UNIVERSE_TEMPLATE = [
  {
    section_key: 'hero',
    label: 'Couverture',
    sort_order: 1,
    content: {
      kicker: 'Nous nous marions',
      title: '',
      subtitle: '',
      cta: 'Confirmer ma présence',
      secondary_cta: 'Découvrir',
      image: '',
      overlay: 38,
    },
  },
  {
    section_key: 'intro',
    label: 'Mot d\u2019accueil',
    sort_order: 2,
    content: { eyebrow: 'Bienvenue', title: '', body: '', image: '', signature: '' },
  },
  {
    section_key: 'countdown',
    label: 'Compte à rebours',
    sort_order: 3,
    content: { eyebrow: 'Le compte à rebours', title: 'Nous nous marions dans', note: '' },
  },
  {
    section_key: 'story',
    label: 'Notre histoire',
    sort_order: 4,
    content: { eyebrow: 'Notre histoire', title: '', body: '', milestones: [] },
  },
  {
    section_key: 'gallery',
    label: 'Galerie',
    sort_order: 5,
    content: { eyebrow: 'Galerie', title: '', images: [] },
  },
  {
    section_key: 'schedule',
    label: 'Programme',
    sort_order: 6,
    content: { eyebrow: 'Le programme', title: '', note: '' },
  },
  {
    section_key: 'practical',
    label: 'Informations pratiques',
    sort_order: 7,
    content: {
      eyebrow: 'Informations pratiques',
      title: '',
      blocks: [
        { icon: 'car', title: 'En voiture', text: '' },
        { icon: 'bus', title: 'En transport', text: '' },
        { icon: 'bed', title: 'Où dormir', text: '' },
        { icon: 'utensils', title: 'Repas', text: '' },
        { icon: 'shirt', title: 'Tenue', text: '' },
        { icon: 'heart', title: 'Enfants', text: '' },
      ],
    },
  },
  {
    section_key: 'rsvp',
    label: 'R\u00e9ponse',
    sort_order: 8,
    content: { eyebrow: 'R\u00e9ponse', title: '', body: '', deadline: '', note: '' },
  },
  {
    section_key: 'faq',
    label: 'Questions fr\u00e9quentes',
    sort_order: 9,
    content: { eyebrow: 'Questions', title: '' },
  },
  {
    section_key: 'registry',
    label: 'Liste de mariage',
    sort_order: 10,
    content: { eyebrow: 'Liste de mariage', title: '', body: '', items: [] },
  },
  {
    section_key: 'guestbook',
    label: 'Livre d\u2019or',
    sort_order: 11,
    content: { eyebrow: 'Livre d\u2019or', title: '', body: '' },
  },
  {
    section_key: 'contact',
    label: 'Contact',
    sort_order: 12,
    content: { eyebrow: 'Contact', title: '', body: '', email: '', phone: '', address: '' },
  },
];

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function randomSuffix(length = 4) {
  return Math.random().toString(36).slice(2, 2 + length);
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

async function authUser(req) {
  const raw = req.headers.authorization || '';
  const token = raw.replace('Bearer ', '').trim();
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data || !data.user) return null;
  return data.user;
}

async function createWedding(user, overrides = {}) {
  const metaName = (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || '';
  const first = metaName.split(' ')[0] || 'Camille';
  const base = {
    user_id: user.id,
    partner_a: first,
    partner_b: 'Prénom',
    title: 'Notre mariage',
    wedding_date: null,
    venue: '',
    address: '',
    city: '',
    theme: 'noir',
    accent: '#0a0a0a',
    hero_image: '',
    published: false,
    rsvp_deadline: null,
  };
  const payload = { ...base, ...overrides };
  payload.slug = `${slugify(payload.partner_a)}-${slugify(payload.partner_b)}-${randomSuffix(4)}`;

  const { data, error } = await db.from('weddings').insert(payload).select().single();
  if (error) throw error;

  const sectionRows = UNIVERSE_TEMPLATE.map((s) => ({
    wedding_id: data.id,
    user_id: user.id,
    section_key: s.section_key,
    label: s.label,
    enabled: true,
    sort_order: s.sort_order,
    content: s.content,
    updated_at: new Date().toISOString(),
  }));
  const { error: sectionError } = await db.from('sections').insert(sectionRows);
  if (sectionError) throw sectionError;

  // Le créateur est propriétaire : registre de membres du mariage.
  const { error: memberError } = await db.from('members').insert({
    wedding_id: data.id,
    user_id: user.id,
    email: (user.email || '').toLowerCase(),
    name: user.user_metadata && user.user_metadata.full_name ? user.user_metadata.full_name : data.partner_a,
    role: 'owner',
    provider_category: null,
    company: null,
    phone: null,
    status: 'active',
    invite_token: null,
    permissions: { manage: true, publish: true },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  if (memberError) throw memberError;

  return data;
}

async function loadBundle(wedding) {
  const id = wedding.id;
  const [sections, guests, tables, schedule, tasks, budget, faqs, inspirations, messages] = await Promise.all([
    db.from('sections').select('*').eq('wedding_id', id).order('sort_order', { ascending: true }),
    db.from('guests').select('*').eq('wedding_id', id).order('name', { ascending: true }),
    db.from('guest_tables').select('*').eq('wedding_id', id).order('sort_order', { ascending: true }),
    db.from('schedule_items').select('*').eq('wedding_id', id).order('sort_order', { ascending: true }),
    db.from('tasks').select('*').eq('wedding_id', id).order('id', { ascending: true }),
    db.from('budget_items').select('*').eq('wedding_id', id).order('id', { ascending: true }),
    db.from('faqs').select('*').eq('wedding_id', id).order('sort_order', { ascending: true }),
    db.from('inspirations').select('*').eq('wedding_id', id).order('created_at', { ascending: false }),
    db.from('messages').select('*').eq('wedding_id', id).order('created_at', { ascending: false }),
  ]);

  const fail = [sections, guests, tables, schedule, tasks, budget, faqs, inspirations, messages].find((r) => r.error);
  if (fail) throw fail.error;

  return {
    wedding,
    sections: sections.data || [],
    guests: guests.data || [],
    tables: tables.data || [],
    schedule: schedule.data || [],
    tasks: tasks.data || [],
    budget: budget.data || [],
    faqs: faqs.data || [],
    inspirations: inspirations.data || [],
    messages: messages.data || [],
  };
}

export default async function handler(req, res) {
  cors(res);
  const rawAuth = req.headers.authorization || '';
  const bearer = rawAuth.replace('Bearer ', '').trim();
  db = await getScopedSupabase(bearer);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const user = await authUser(req);
    if (!user) return res.status(401).json({ error: 'Session expirée, reconnectez-vous.' });

    if (req.method === 'GET') {
      const wanted = req.query && req.query.wedding ? String(req.query.wedding) : null;
      let wedding = null;

      if (wanted) {
        const { data } = await db
          .from('weddings')
          .select('*')
          .eq('user_id', user.id)
          .eq('slug', wanted)
          .limit(1);
        wedding = data && data[0] ? data[0] : null;
      }

      if (!wedding) {
        const { data } = await db
          .from('weddings')
          .select('*')
          .eq('user_id', user.id)
          .order('id', { ascending: true })
          .limit(1);
        wedding = data && data[0] ? data[0] : null;
      }

      if (!wedding) wedding = await createWedding(user);

      const bundle = await loadBundle(wedding);
      return res.status(200).json(bundle);
    }

    const body = req.body || {};
    const resource = String(body.resource || '');
    const action = String(body.action || '');

    if (resource === 'wedding') {
      if (req.method === 'POST' && action === 'new') {
        const current = body.current || {};
        const created = await createWedding(user, {
          partner_a: current.partner_a,
          partner_b: current.partner_b,
          title: current.title,
          venue: current.venue,
          city: current.city,
        });
        return res.status(201).json({ wedding: created });
      }
      const id = Number(body.id || (body.data && body.data.id));
      const { id: _ignored, ...patch } = body.data || {};
      const { data, error } = await db
        .from('weddings')
        .update(patch)
        .eq('id', id)
        .eq('user_id', user.id)
        .select();
      if (error) throw error;
      if (!data || data.length === 0) {
        return res.status(404).json({ error: 'Mariage introuvable ou non autorisé.' });
      }
      return res.status(200).json({ wedding: data[0] });
    }

    const table = RESOURCE_TABLES[resource];
    if (!table) return res.status(400).json({ error: 'Ressource inconnue.' });

    const { data: owned } = await db
      .from('weddings')
      .select('id')
      .eq('user_id', user.id);
    const ownedIds = (owned || []).map((w) => w.id);
    const requestedId = Number(body.weddingId);
    const weddingId = ownedIds.includes(requestedId) ? requestedId : ownedIds[0] ?? null;
    if (!weddingId) return res.status(400).json({ error: 'Aucun mariage associé à ce compte.' });

    if (req.method === 'POST') {
      const payload = {
        ...(body.data || {}),
        wedding_id: weddingId,
        user_id: user.id,
      };
      if (resource === 'guests' && !payload.token) payload.token = randomSuffix(10);
      const { data, error } = await db.from(table).insert(payload).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const id = Number(body.id);
      if (!id) return res.status(400).json({ error: 'Identifiant manquant.' });
      const { data, error } = await db
        .from(table)
        .update(body.data || {})
        .eq('id', id)
        .eq('wedding_id', weddingId)
        .select();
      if (error) throw error;
      if (!data || data.length === 0) {
        return res.status(404).json({ error: 'Élément introuvable ou non autorisé.' });
      }
      return res.status(200).json(data[0]);
    }

    if (req.method === 'DELETE') {
      const id = Number(body.id);
      if (!id) return res.status(400).json({ error: 'Identifiant manquant.' });
      const { error } = await db.from(table).delete().eq('id', id).eq('wedding_id', weddingId);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error('studio API error:', err);
    return res.status(500).json({ error: err.message || 'Erreur serveur' });
  }
}

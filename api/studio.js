import {normalizeMomentAccess} from './_guest-access.js';
import { occupied, placementError } from './_seating.js';
import {budgetAmounts} from './_budget.js';
import { requireUser, HttpError } from './_permissions.js';

const publicEnabled = () => process.env.UNION_PUBLIC_WEDDING_ENABLED === 'true' && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
const cleanText = (value, max = 200) => typeof value === 'string' ? value.trim().slice(0,max) : '';
const randomToken = () => crypto.randomUUID().replace(/-/g,'') + crypto.randomUUID().replace(/-/g,'');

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

async function createWedding(db, user, overrides = {}) {
  const first = cleanText(overrides.partner_a,100);
  const second = cleanText(overrides.partner_b,100);
  if (!first || !second) throw new HttpError(400,'Renseignez les deux prénoms.');
  const date = cleanText(overrides.wedding_date,40);
  if (!date || !Number.isFinite(Date.parse(date))) throw new HttpError(400,'Date du mariage requise.');
  const base = {
    user_id: user.id,
    partner_a: first,
    partner_b: second,
    title: cleanText(overrides.title) || first + ' & ' + second,
    wedding_date: new Date(date).toISOString(),
    venue: cleanText(overrides.venue),
    address: cleanText(overrides.address,300),
    city: cleanText(overrides.city),
    theme: 'noir',
    accent: '#0a0a0a',
    hero_image: '',
    published: false,
    rsvp_deadline: null,
  };
  const payload = { ...base };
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
  if (sectionError) { await db.from('weddings').delete().eq('id',data.id).eq('user_id',user.id); throw sectionError; }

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
  if (memberError) { await db.from('weddings').delete().eq('id',data.id).eq('user_id',user.id); throw memberError; }

  return data;
}

async function loadBundle(db, wedding) {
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
    publicEnabled: publicEnabled(),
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
  if (req.method === 'OPTIONS') return res.status(204).end();
  res.setHeader('Cache-Control','private, no-store');
  try {
    const {user,db} = await requireUser(req);

    if (req.method === 'GET') {
      const wanted = req.query && req.query.wedding ? String(req.query.wedding) : null;
      let wedding = null;

      if (wanted) {
        const { data,error } = await db
          .from('weddings')
          .select('*')
          .eq('user_id', user.id)
          .eq('slug', wanted)
          .limit(1);
        if (error) throw error;
        wedding = data && data[0] ? data[0] : null;
      }

      if (wanted && !wedding) throw new HttpError(404,'Mariage demandé introuvable. Sélectionnez un autre dossier.');
      if (!wedding) {
        const { data,error } = await db
          .from('weddings')
          .select('*')
          .eq('user_id', user.id)
          .order('id', { ascending: true })
          .limit(1);
        if (error) throw error;
        wedding = data && data[0] ? data[0] : null;
      }

      if (!wedding) return res.status(200).json({wedding:null,needsWedding:true});
      const bundle = await loadBundle(db,wedding);
      return res.status(200).json(bundle);
    }

    const body = req.body || {};
    const resource = String(body.resource || '');
    const action = String(body.action || '');

    if (resource === 'wedding') {
      if (req.method === 'POST' && action === 'new') {
        const current = body.current || {};
        const created = await createWedding(db,user,current);
        return res.status(201).json({ wedding: created });
      }
      const id = Number(body.id || (body.data && body.data.id));
      if (req.method !== 'PUT') return res.status(405).json({error:'Méthode non autorisée.'});
      const allowed = ['partner_a','partner_b','title','wedding_date','venue','address','city','theme','accent','display_font','body_font','hero_image','published','rsvp_deadline'];
      const patch = Object.fromEntries(Object.entries(body.data || {}).filter(([key])=>allowed.includes(key)));
      if (patch.published === true && !publicEnabled()) throw new HttpError(409,'Publication publique non ouverte dans cette recette. Utilisez l’aperçu privé.');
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

    const table = Object.hasOwn(RESOURCE_TABLES,resource) ? RESOURCE_TABLES[resource] : null;
    if (!table) return res.status(400).json({ error: 'Ressource inconnue.' });

    const { data: owned, error: ownedError } = await db
      .from('weddings')
      .select('id')
      .eq('user_id', user.id);
    if (ownedError) throw ownedError;
    const requestedId = Number(body.weddingId);
    if (!Number.isSafeInteger(requestedId) || !(owned || []).some(w=>w.id===requestedId)) throw new HttpError(404,'Mariage introuvable ou non autorisé.');
    const weddingId = requestedId;
    const {id:_id,user_id:_user,wedding_id:_wedding,token:_token,created_at:_created,...resourcePatch} = body.data || {};

    if((req.method==='POST'||req.method==='PUT')&&resource==='guests'&&Object.hasOwn(resourcePatch,'moment_access')){
      let ids;try{ids=normalizeMomentAccess(resourcePatch.moment_access)}catch(e){throw new HttpError(400,e.message)}
      if(ids?.length){const found=await db.from('schedule_items').select('id').eq('wedding_id',weddingId).in('id',ids);if(found.error)throw found.error;if(found.data?.length!==ids.length)throw new HttpError(400,'Moment hors de ce mariage ou supprimé.');}
      resourcePatch.moment_access=ids;
    }
    if((req.method==='POST'||req.method==='PUT')&&resource==='budget'){
      const previous=req.method==='PUT'?await db.from('budget_items').select('*').eq('id',Number(body.id)).eq('wedding_id',weddingId).maybeSingle():{data:{planned:0,actual:0,paid:false,paid_amount:null},error:null};
      if(previous.error)throw previous.error;if(!previous.data)throw new HttpError(404,'Poste introuvable.');
      const capability=await db.from('budget_items').select('paid_amount').limit(1);
      if(capability.error){if(['42703','PGRST204'].includes(capability.error.code))throw new HttpError(503,'Le budget nécessite une mise à niveau de la base. Aucune modification enregistrée.');throw capability.error;}
      const merged={...previous.data,...resourcePatch};
      if(Object.hasOwn(resourcePatch,'paid')&&!Object.hasOwn(resourcePatch,'paid_amount'))merged.paid_amount=resourcePatch.paid?merged.actual:0;
      try{const a=budgetAmounts(merged);resourcePatch.planned=a.planned/100;resourcePatch.actual=a.committed/100;resourcePatch.paid_amount=a.paid/100;resourcePatch.paid=a.committed>0&&a.paid===a.committed}catch(e){throw new HttpError(400,e.message)}
    }

    // Preflight on the same wedding for every API mutation; DB atomic enforcement is a separate migration.
    if ((req.method==='POST'||req.method==='PUT')&&(resource==='guests'||resource==='tables')){
      const [g,t]=await Promise.all([db.from('guests').select('id,wedding_id,table_id,party_size').eq('wedding_id',weddingId),db.from('guest_tables').select('id,wedding_id,capacity').eq('wedding_id',weddingId)]);
      if(g.error)throw g.error;if(t.error)throw t.error;
      const guests=g.data||[],tables=t.data||[];
      const currentId=Number(body.id);
      if(resource==='guests'){
        const previous=req.method==='PUT'?guests.find(x=>x.id===currentId):{id:null,wedding_id:weddingId,party_size:1,table_id:null};
        if(!previous)throw new HttpError(404,'Invité introuvable.');
        const guest={...previous,...resourcePatch,wedding_id:weddingId};
        if(!Number.isInteger(guest.party_size)||guest.party_size<1||guest.party_size>50)throw new HttpError(400,'Nombre de places invalide.');
        const problem=placementError(guests,tables,guest,guest.table_id);
        if(problem)throw new HttpError(409,problem);
      }else{
        const previous=req.method==='PUT'?tables.find(x=>x.id===currentId):{capacity:10};
        if(!previous)throw new HttpError(404,'Table introuvable.');
        const capacity=Object.hasOwn(resourcePatch,'capacity')?resourcePatch.capacity:previous.capacity;
        if(!Number.isInteger(capacity)||capacity<1||capacity>500)throw new HttpError(400,'Capacité de 1 à 500 requise.');
        if(req.method==='PUT'&&occupied(guests,currentId)>capacity)throw new HttpError(409,'Capacité inférieure aux places réservées.');
      }
    }

    if (req.method === 'POST') {
      const payload = {
        ...resourcePatch,
        wedding_id: weddingId,
        user_id: user.id,
      };
      if (resource === 'guests') payload.token = randomToken();
      const { data, error } = await db.from(table).insert(payload).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const id = Number(body.id);
      if (!id) return res.status(400).json({ error: 'Identifiant manquant.' });
      const { data, error } = await db
        .from(table)
        .update(resourcePatch)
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
      const { data,error } = await db.from(table).delete().eq('id', id).eq('wedding_id', weddingId).select('id');
      if (error) throw error;
      if (!data?.length) throw new HttpError(404,'Élément introuvable ou non autorisé.');
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error('studio API error:', err);
    return res.status(err instanceof HttpError ? err.status : ['23514','23503','23505'].includes(err.code)?409:500).json({ error: err instanceof HttpError ? err.message : ['23514','23503','23505'].includes(err.code)?'Modification incompatible avec les données existantes. Rechargez et vérifiez les contraintes.':'Erreur serveur.' });
  }
}

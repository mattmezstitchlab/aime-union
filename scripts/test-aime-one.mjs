/**
 * Tests automatisés — Union (univers Mariage) / AIME ONE
 *
 *   node scripts/test-aime-one.mjs
 *
 * Le script démarre les handlers API en mémoire, crée un compte de démonstration
 * éphémère et vérifie : isolation entre mariages, accès aux brouillons,
 * sécurité des liens RSVP, protection des données personnelles, absence de
 * données codées en dur dans les nouveaux projets, intégrité du manifeste
 * d’instruments et non-régression (12 sections, 5 thèmes).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ------------------------------ environnement ----------------------------- */
const { loadEnv, hasDatabase, skipWithoutDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) skipWithoutDatabase('Suite AIME ONE (intégration)');

const { createClient } = await import('@supabase/supabase-js');
const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');
const site = (await import('../api/site.js')).default;
const studio = (await import('../api/studio.js')).default;
const media = (await import('../api/media.js')).default;

const supabase = (await getServiceSupabase()) || (await getPublicSupabase());
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});

/* ------------------------------ micro framework --------------------------- */
const results = [];
let currentSuite = '';

function suite(name) {
  currentSuite = name;
  console.log(`\n\u001b[1m${name}\u001b[0m`);
}

function check(label, condition, detail = '') {
  const ok = Boolean(condition);
  results.push({ suite: currentSuite, label, ok, detail });
  console.log(`  ${ok ? '\u2713' : '\u2717'} ${label}${detail ? ` — ${detail}` : ''}`);
  return ok;
}

/* ------------------------------- helpers ---------------------------------- */
function mockRes() {
  const res = { statusCode: 200, body: null, headers: {} };
  res.setHeader = (key, value) => {
    res.headers[key] = value;
  };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (payload) => {
    res.body = payload;
    return res;
  };
  res.send = (payload) => {
    res.body = payload;
    return res;
  };
  res.end = () => res;
  return res;
}

async function call(handler, { method = 'GET', query = {}, headers = {}, body } = {}) {
  const res = mockRes();
  await handler({ method, query, headers, body }, res);
  return res;
}

const auth = (token) => ({ authorization: `Bearer ${token}` });

async function loadTypeScript(file) {
  const esbuild = await import('esbuild');
  const result = await esbuild.build({
    entryPoints: [path.join(root, file)],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    write: false,
    external: ['react', 'react-dom'],
  });
  const out = path.join('/tmp', `aime-${path.basename(file).replace(/\.tsx?$/, '')}.mjs`);
  fs.writeFileSync(out, result.outputFiles[0].text);
  return import(out);
}

/* ------------------------------- préparation ------------------------------ */
const DEMO = { email: 'demo@example.com', password: 'password123' };
const { data: signIn, error: signInError } = await anon.auth.signInWithPassword(DEMO);
if (signInError) {
  console.error('Connexion de démonstration impossible :', signInError.message);
  process.exit(1);
}
const token = signIn.session.access_token;

const created = { weddings: [], guests: [], messages: [], media: [] };

async function cleanup() {
  for (const id of created.weddings) {
    await supabase.from('sections').delete().eq('wedding_id', id);
    await supabase.from('guests').delete().eq('wedding_id', id);
    await supabase.from('guest_tables').delete().eq('wedding_id', id);
    await supabase.from('schedule_items').delete().eq('wedding_id', id);
    await supabase.from('tasks').delete().eq('wedding_id', id);
    await supabase.from('budget_items').delete().eq('wedding_id', id);
    await supabase.from('faqs').delete().eq('wedding_id', id);
    await supabase.from('inspirations').delete().eq('wedding_id', id);
    await supabase.from('messages').delete().eq('wedding_id', id);
    await supabase.from('media').delete().eq('wedding_id', id);
    await supabase.from('weddings').delete().eq('id', id);
  }
  for (const email of created.guests) {
    await supabase.from('guests').delete().eq('email', email);
  }
  for (const id of created.guestIds || []) {
    await supabase.from('guests').delete().eq('id', id);
  }
  for (const id of created.media) {
    await supabase.from('media').delete().eq('id', id);
  }
}

/* ================================ TESTS =================================== */

suite('1 · Accès public aux mini-sites');
const publicRes = await call(site, { query: { slug: 'camille-etienne-2027' } });
check('Le mini-site publié est accessible sans authentification', publicRes.statusCode === 200);
check(
  'Le payload public ne contient aucune liste d’invités',
  !Array.isArray(publicRes.body?.guests) && !JSON.stringify(publicRes.body || {}).includes('allergies'),
  'seules des statistiques agrégées sont exposées',
);

const newProject = await call(studio, {
  method: 'POST',
  headers: auth(token),
  body: { resource: 'wedding', action: 'new', current: { partner_a: 'Test', partner_b: 'Projet' } },
});
const draftSlug = newProject.body?.wedding?.slug;
check('Un nouveau projet peut être créé via l’API', Boolean(draftSlug), draftSlug);

let draftId = null;
if (draftSlug) {
  const { data } = await supabase.from('weddings').select('id').eq('slug', draftSlug).limit(1);
  draftId = data && data[0] ? data[0].id : null;
  if (draftId) created.weddings.push(draftId);
}

const draftAnon = await call(site, { query: { slug: draftSlug } });
check('Un brouillon renvoie 404 pour un visiteur non autorisé', draftAnon.statusCode === 404, `HTTP ${draftAnon.statusCode}`);
const draftOwner = await call(site, { query: { slug: draftSlug }, headers: auth(token) });
check('Un brouillon reste visible par les mariés (jeton porteur)', draftOwner.statusCode === 200);
const draftPost = await call(site, {
  method: 'POST',
  headers: {},
  body: { type: 'rsvp', slug: draftSlug, name: 'Intrus', email: 'intrusion@exemple.fr', status: 'accepted' },
});
check('Les réponses RSVP sont refusées sur un brouillon', draftPost.statusCode === 403, `HTTP ${draftPost.statusCode}`);

suite('2 · Liens RSVP personnels et intégrité des réponses');
const inviteGuest = await call(studio, {
  method: 'POST',
  headers: auth(token),
  body: {
    resource: 'guests',
    data: {
      name: 'Camille Martin',
      email: `camille.martin.${Date.now()}@exemple.fr`,
      group_name: 'Famille Martin',
      status: 'pending',
      party_size: 2,
      token: `test-token-${Date.now()}`,
    },
  },
});
const guestId = inviteGuest.body?.id;
const guestToken = inviteGuest.body?.token;
if (guestId) created.guests.push(inviteGuest.body.email);

const wrongToken = await call(site, {
  method: 'POST',
  headers: {},
  body: {
    type: 'rsvp',
    slug: 'camille-etienne-2027',
    token: 'token-inexistant',
    name: 'Intrus',
    email: 'intrusion@exemple.fr',
    status: 'accepted',
  },
});
check('Un jeton RSVP invalide est refusé', wrongToken.statusCode === 403, `HTTP ${wrongToken.statusCode}`);

const before = await supabase.from('guests').select('*').eq('id', guestId).limit(1);
const beforeRow = before.data && before.data[0];

const noToken = await call(site, {
  method: 'POST',
  headers: {},
  body: {
    type: 'rsvp',
    slug: 'camille-etienne-2027',
    name: 'Camille Martin',
    email: beforeRow.email,
    status: 'declined',
    party_size: 2,
  },
});
check(
  'Une réponse sans jeton ne peut pas modifier une réponse existante',
  noToken.statusCode === 409,
  `HTTP ${noToken.statusCode}`,
);

const after = await supabase.from('guests').select('*').eq('id', guestId).limit(1);
check(
  'La fiche invitée est restée inchangée après la tentative',
  after.data && after.data[0] && after.data[0].status === beforeRow.status,
  `statut ${after.data?.[0]?.status}`,
);

const withToken = await call(site, {
  method: 'POST',
  headers: {},
  body: {
    type: 'rsvp',
    slug: 'camille-etienne-2027',
    token: guestToken,
    name: 'Camille Martin',
    email: beforeRow.email,
    status: 'accepted',
    party_size: 2,
    meal: 'Végétarien',
  },
});
check('Une réponse munie du bon jeton est acceptée', withToken.statusCode === 201, `HTTP ${withToken.statusCode}`);

const afterToken = await supabase.from('guests').select('*').eq('id', guestId).limit(1);
check(
  'Seule la fiche concernée a été modifiée',
  afterToken.data && afterToken.data[0] && afterToken.data[0].status === 'accepted',
  `statut ${afterToken.data?.[0]?.status}`,
);

const overflow = await call(site, {
  method: 'POST',
  headers: {},
  body: {
    type: 'rsvp',
    slug: 'camille-etienne-2027',
    token: guestToken,
    name: 'Camille Martin',
    email: beforeRow.email,
    status: 'accepted',
    party_size: 9,
  },
});
const overflowRow = await supabase.from('guests').select('party_size').eq('id', guestId).limit(1);
check(
  'Le nombre de personnes est plafonné par l’invitation',
  overflowRow.data?.[0]?.party_size === 2,
  `party_size ${overflowRow.data?.[0]?.party_size}`,
);

const spontaneous = await call(site, {
  method: 'POST',
  headers: {},
  body: {
    type: 'rsvp',
    slug: 'camille-etienne-2027',
    name: 'Invité Spontané',
    email: `spontane.${Date.now()}@exemple.fr`,
    status: 'accepted',
    party_size: 4,
  },
});
check('Une réponse spontanée crée une fiche (sans écraser d’invité)', spontaneous.statusCode === 201);
if (spontaneous.body?.id) {
  created.guestIds = created.guestIds || [];
  created.guestIds.push(spontaneous.body.id);
  const row = await supabase.from('guests').select('party_size').eq('id', spontaneous.body.id).limit(1);
  check(
    'Une réponse spontanée est limitée à une personne',
    row.data?.[0]?.party_size === 1,
    `party_size ${row.data?.[0]?.party_size}`,
  );
}

suite('3 · Isolation entre mariages');
const otherWedding = await supabase
  .from('weddings')
  .insert({
    user_id: 'autre-utilisateur-uuid',
    slug: `test-isolation-${Date.now()}`,
    partner_a: 'Autre',
    partner_b: 'Univers',
    title: 'Autre mariage',
    wedding_date: '2027-01-01T15:00:00Z',
    venue: 'Lieu',
    city: 'Ville',
    theme: 'noir',
    accent: '#0a0a0a',
    published: true,
  })
  .select()
  .single();
created.weddings.push(otherWedding.data.id);
await supabase.from('sections').insert({
  wedding_id: otherWedding.data.id,
  user_id: 'autre-utilisateur-uuid',
  section_key: 'hero',
  label: 'Couverture',
  enabled: true,
  sort_order: 1,
  content: { title: 'Secret' },
});
const otherSection = await supabase
  .from('sections')
  .select('*')
  .eq('wedding_id', otherWedding.data.id)
  .limit(1);

const isolationGet = await call(studio, { query: { wedding: otherWedding.data.slug }, headers: auth(token) });
check(
  'Un utilisateur ne peut pas ouvrir le mini-site d’un autre mariage',
  isolationGet.statusCode === 200 && isolationGet.body?.wedding?.slug !== otherWedding.data.slug,
  `slug renvoyé ${isolationGet.body?.wedding?.slug}`,
);

const isolationPut = await call(studio, {
  method: 'PUT',
  headers: auth(token),
  body: {
    resource: 'sections',
    id: otherSection.data[0].id,
    weddingId: otherWedding.data.id,
    data: { content: { title: 'Piraté' } },
  },
});
const untouched = await supabase
  .from('sections')
  .select('content')
  .eq('id', otherSection.data[0].id)
  .limit(1);
check(
  'Une écriture sur le mariage d’un autre utilisateur est sans effet',
  untouched.data?.[0]?.content?.title === 'Secret',
  `titre ${untouched.data?.[0]?.content?.title}`,
);

const otherPublic = await call(site, { query: { slug: otherWedding.data.slug } });
check(
  'Un mini-site publié d’un autre couple reste public (par design)',
  otherPublic.statusCode === 200,
);

suite('4 · Médias et données personnelles');
if (draftId) {
  const mediaRow = await supabase
    .from('media')
    .insert({
      wedding_id: draftId,
      user_id: 'autre',
      file_name: 'test.png',
      mime_type: 'image/png',
      data: Buffer.from('test').toString('base64'),
    })
    .select()
    .single();
  created.media.push(mediaRow.data.id);
  const mediaAnon = await call(media, { query: { id: String(mediaRow.data.id) } });
  check('Un média de brouillon est masqué aux visiteurs', mediaAnon.statusCode === 404, `HTTP ${mediaAnon.statusCode}`);
  const mediaOwner = await call(media, { query: { id: String(mediaRow.data.id) }, headers: auth(token) });
  check('Un média de brouillon reste lisible par les mariés', mediaOwner.statusCode === 200);
}

suite('5 · Projets réels sans données codées en dur');
if (draftId) {
  const sections = await supabase.from('sections').select('*').eq('wedding_id', draftId).order('sort_order');
  const dump = JSON.stringify(sections.data || []);
  check('Le nouveau projet contient les 12 sections', sections.data?.length === 12, `${sections.data?.length} sections`);
  check(
    'Aucune donnée de démonstration (noms, photos, lieu) n’est injectée',
    !dump.includes('Camille') && !dump.includes('Étienne') && !dump.includes('/images/'),
  );
  const row = await supabase.from('weddings').select('*').eq('id', draftId).limit(1);
  check(
    'Le nouveau projet n’a ni date, ni lieu, ni photo de couverture',
    !row.data?.[0]?.wedding_date && !row.data?.[0]?.venue && !row.data?.[0]?.hero_image,
  );
}

suite('6 · Intégrité du manifeste d’instruments AIME ONE');
const universe = await loadTypeScript('src/lib/universe.ts');
const themes = await loadTypeScript('src/lib/themes.ts');
const ids = universe.INSTRUMENTS.map((instrument) => instrument.id);
const expected = [
  'editor',
  'mini-site',
  'themes',
  'collections',
  'attendees',
  'rsvp',
  'seating',
  'schedule',
  'budget',
  'tasks',
  'moodboard',
  'communication',
  'messages',
  'publication',
  'media',
];
check(
  'Les 15 instruments universels sont déclarés',
  expected.every((id) => ids.includes(id)) && ids.length === expected.length,
  `${ids.length} instruments`,
);
check('Chaque instrument possède un rôle de contrat', universe.INSTRUMENTS.every((i) => Boolean(i.contractRole)));
check(
  'Les relations pointent vers des instruments existants',
  universe.RELATIONS.every((relation) => relation.to === 'dashboard' || ids.includes(relation.to)),
);
check('Le manifeste est versionné', Boolean(universe.UNIVERSE_MANIFEST.version), universe.UNIVERSE_MANIFEST.version);
check(
  'Les 5 themes sont préservés (non-régression)',
  themes.THEMES.length === 5,
  `${themes.THEMES.length} thèmes`,
);

suite('7 · Causalité : le contenu dérive de l’identité');
const derived = universe.deriveSectionContent(
  {
    id: 1,
    user_id: 'x',
    slug: 'x',
    partner_a: 'Camille',
    partner_b: 'Étienne',
    title: 'Camille & Étienne',
    wedding_date: '2027-06-19T15:00:00Z',
    venue: 'Domaine',
    address: '12 chemin',
    city: 'Annecy',
    theme: 'noir',
    accent: '#0a0a0a',
    display_font: null,
    body_font: null,
    hero_image: '',
    published: true,
    rsvp_deadline: '2027-04-15',
  },
  'hero',
  { title: '', subtitle: '' },
);
check(
  'La couverture dérive date, lieu et ville',
  derived.subtitle.includes('19 juin 2027') && derived.subtitle.includes('Domaine'),
  String(derived.subtitle),
);
const derivedRsvp = universe.deriveSectionContent(
  { rsvp_deadline: '2027-04-15', partner_a: 'A', partner_b: 'B' },
  'rsvp',
  { body: '', deadline: '' },
);
check(
  'La section RSVP dérive la date limite de réponse',
  String(derivedRsvp.deadline) === '2027-04-15' && String(derivedRsvp.body).includes('15 avril 2027'),
);
const overridden = universe.deriveSectionContent(
  { partner_a: 'A', partner_b: 'B', wedding_date: '2027-06-19T15:00:00Z', venue: 'Lieu' },
  'hero',
  { subtitle: 'Texte libre' },
);
check('Une saisie manuelle prime sur la valeur dérivée', overridden.subtitle === 'Texte libre');

/* ------------------------------- conclusion -------------------------------- */
await cleanup();

const failed = results.filter((result) => !result.ok);
const summary = {
  date: new Date().toISOString().slice(0, 10),
  total: results.length,
  passed: results.length - failed.length,
  failed: failed.length,
  results,
};

fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs', 'test-results.json'), JSON.stringify(summary, null, 2));

console.log(`\n${summary.passed}/${summary.total} tests réussis, ${summary.failed} échec(s).`);
if (failed.length) {
  failed.forEach((failure) => console.log(`  ✗ [${failure.suite}] ${failure.label}`));
  process.exit(1);
}

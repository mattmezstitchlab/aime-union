/**
 * Recette automatisée — UNION (mariés / prestataires / invités)
 *
 *   node scripts/test-recette.mjs
 *
 * Couvre : inscription, connexion, création de mariage, invitation du
 * conjoint, édition, publication, RSVP, invitation et acceptation d’un
 * prestataire, modification du programme, isolation entre mariages, isolation
 * entre prestataires, protection des brouillons, upload de média.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { loadEnv, hasDatabase, skipWithoutDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) skipWithoutDatabase('Recette fonctionnelle (intégration)');

const { createClient } = await import('@supabase/supabase-js');
const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');
const site = (await import('../api/site.js')).default;
const studio = (await import('../api/studio.js')).default;
const team = (await import('../api/team.js')).default;
const provider = (await import('../api/provider.js')).default;
const space = (await import('../api/wedding-space.js')).default;
const upload = (await import('../api/upload.js')).default;
const account = (await import('../api/account.js')).default;

const service = await getServiceSupabase();
const db = service || (await getPublicSupabase());
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});

const results = [];
let suiteName = '';

function suite(name) {
  suiteName = name;
  console.log(`\n\u001b[1m${name}\u001b[0m`);
}

function check(label, condition, detail = '') {
  const ok = Boolean(condition);
  results.push({ suite: suiteName, label, ok, detail });
  console.log(`  ${ok ? '\u2713' : '\u2717'} ${label}${detail ? ` — ${detail}` : ''}`);
  return ok;
}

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

const created = { weddings: [], guests: [], members: [], media: [] };

async function cleanup() {
  // Comptes de test : supprimés uniquement si la clé service role est disponible.
  if (service && service.auth && service.auth.admin) {
    for (const email of [newEmail, providerEmail]) {
      const { data: list } = await service.auth.admin.listUsers();
      const found = (list?.users || []).find((item) => item.email === email);
      if (found) await service.auth.admin.deleteUser(found.id);
    }
  }

  for (const id of created.weddings) {
    for (const table of [
      'sections',
      'guests',
      'guest_tables',
      'schedule_items',
      'tasks',
      'budget_items',
      'faqs',
      'inspirations',
      'messages',
      'documents',
      'wedding_messages',
      'provider_missions',
      'media',
      'members',
    ]) {
      await db.from(table).delete().eq('wedding_id', id);
    }
    await db.from('weddings').delete().eq('id', id);
  }
  for (const email of created.guests) await db.from('guests').delete().eq('email', email);
  for (const id of created.media) await db.from('media').delete().eq('id', id);
}

/* ============================ 1. AUTHENTIFICATION ========================= */
suite('1 · Inscription & connexion');
const stamp = Date.now();
const newEmail = `recette.${stamp}@exemple.fr`;
const { data: signup, error: signupError } = await anon.auth.signUp({
  email: newEmail,
  password: 'motdepasse123',
  options: { data: { full_name: 'Recette' } },
});
const signupUserId = signup.user?.id;
const signupToken = signup.session?.access_token;
check(
  'Inscription acceptée par le service d’authentification',
  !signupError && Boolean(signup.user || signup.session),
  signupError ? signupError.message : signup.user?.id,
);

const { data: signIn, error: signInError } = await anon.auth.signInWithPassword({
  email: 'demo@example.com',
  password: 'password123',
});
check('Connexion du compte de démonstration', !signInError && Boolean(signIn.session), signInError?.message);

const { data: demoSignIn } = await anon.auth.signInWithPassword({
  email: 'demo@example.com',
  password: 'password123',
});
const token = demoSignIn.session.access_token;

/* ====================== 2. CRÉATION & ÉQUIPE ============================ */
suite('2 · Création de mariage & équipe');
const created1 = await call(studio, {
  method: 'POST',
  headers: auth(token),
  body: { resource: 'wedding', action: 'new', current: { partner_a: 'Recette', partner_b: 'Projet' } },
});
const weddingSlug = created1.body?.wedding?.slug;
check('Création d’un mariage', created1.statusCode === 201 && Boolean(weddingSlug), weddingSlug);

const { data: newWedding } = await db.from('weddings').select('*').eq('slug', weddingSlug).limit(1);
const weddingId = newWedding?.[0]?.id;
if (weddingId) created.weddings.push(weddingId);

const spouseInvite = await call(team, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'invite-spouse',
    wedding_id: weddingId,
    name: 'Conjoint·e',
    email: 'demo@example.com',
  },
});
check('Invitation du conjoint créée', spouseInvite.statusCode === 201 && Boolean(spouseInvite.body?.invite?.token));
const spouseToken = spouseInvite.body?.invite?.token;

const spouseAccept = await call(provider, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'accept-invite', token: spouseToken },
});
check('Le conjoint accepte l’invitation', spouseAccept.statusCode === 200 && spouseAccept.body?.member?.status === 'active');
const { data: spouseMember } = await db
  .from('members')
  .select('*')
  .eq('wedding_id', weddingId)
  .eq('role', 'owner')
  .neq('id', created1.body?.wedding?.id);
check('Le conjoint est enregistré comme propriétaire', (spouseMember || []).length >= 1);

suite('3 · Édition, publication & mini-site');
const sections = await db.from('sections').select('*').eq('wedding_id', weddingId).order('sort_order');
check('Le nouveau projet expose les 12 sections', sections.data?.length === 12, `${sections.data?.length}`);
const firstSection = sections.data?.[0];
const edit = await call(studio, {
  method: 'PUT',
  headers: auth(token),
  body: {
    resource: 'sections',
    id: firstSection.id,
    weddingId,
    data: { content: { ...firstSection.content, title: 'Amélie & Victor' } },
  },
});
check('Édition d’une section du mini-site', edit.statusCode === 200);

const publish = await call(studio, {
  method: 'PUT',
  headers: auth(token),
  body: { resource: 'wedding', id: weddingId, weddingId, data: { published: true } },
});
check('Publication du mini-site', publish.statusCode === 200 && publish.body?.wedding?.published === true);

const publicSite = await call(site, { query: { slug: weddingSlug } });
check('Mini-site publié accessible', publicSite.statusCode === 200);
check(
  'Le contenu édité est celui servi publiquement',
  JSON.stringify(publicSite.body?.sections || []).includes('Amélie & Victor'),
);

suite('4 · RSVP & invitations personnelles');
const guestEmail = `invite.${stamp}@exemple.fr`;
const guest = await call(studio, {
  method: 'POST',
  headers: auth(token),
  body: {
    resource: 'guests',
    weddingId,
    data: { name: 'Invité Recette', email: guestEmail, status: 'pending', party_size: 2, token: `recette-${stamp}` },
  },
});
created.guests.push(guestEmail);
check('Ajout d’un invité', guest.statusCode === 201);

const rsvpOk = await call(site, {
  method: 'POST',
  headers: {},
  body: {
    type: 'rsvp',
    slug: weddingSlug,
    token: `recette-${stamp}`,
    name: 'Invité Recette',
    email: guestEmail,
    status: 'accepted',
    party_size: 2,
    meal: 'Végétarien',
  },
});
check('Réponse RSVP via le lien personnel', rsvpOk.statusCode === 201 && rsvpOk.body?.updated === true);

const rsvpNoToken = await call(site, {
  method: 'POST',
  headers: {},
  body: { type: 'rsvp', slug: weddingSlug, name: 'Intrus', email: guestEmail, status: 'declined' },
});
check('Une réponse existante ne peut pas être écrasée sans jeton', rsvpNoToken.statusCode === 409);

suite('5 · Prestataires : invitation, mission, acceptation');
const providerInvite = await call(team, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'invite-provider',
    wedding_id: weddingId,
    email: 'demo@example.com',
    name: 'Léa Prestataire',
    company: 'Studio Lumière',
    category: 'photographe',
    mission: { title: 'Reportage photo', description: 'Journée complète', fee: 2500, location: 'Domaine' },
  },
});
check('Invitation d’un prestataire', providerInvite.statusCode === 201 && Boolean(providerInvite.body?.invite?.token));
const providerInviteToken = providerInvite.body?.invite?.token;
const missionId = providerInvite.body?.mission?.id;

const providerAccept = await call(provider, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'accept-invite', token: providerInviteToken },
});
check('Acceptation de l’invitation professionnelle', providerAccept.statusCode === 200);
const { data: providerProfile } = await db.from('providers').select('*').eq('user_id', (await resolveUserId(token))).limit(1);
check('Le profil professionnel est créé automatiquement', (providerProfile || []).length === 1);

const missionConfirm = await call(provider, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'mission', id: missionId, status: 'confirmed', preparation: 'ready' },
});
check('Confirmation de la mission', missionConfirm.statusCode === 200 && missionConfirm.body?.status === 'confirmed');

const missionIssue = await call(provider, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'mission', id: missionId, issue: 'Objectif à remplacer' },
});
check('Signalement d’une difficulté', missionIssue.statusCode === 200 && Boolean(missionIssue.body?.state?.issue));

const missionProposal = await call(provider, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'mission', id: missionId, proposal: { field: 'starts_at', value: '16:30', label: 'Début' } },
});
check('Proposition de modification transmise', missionProposal.statusCode === 200 && Boolean(missionProposal.body?.state?.proposal));

suite('6 · Causalité : programme & representations');
const scheduleItem = await db.from('schedule_items').select('*').eq('wedding_id', weddingId).limit(1);
if (scheduleItem.data?.[0]) {
  await db
    .from('schedule_items')
    .update({ start_time: '17:45', title: 'Cérémonie déplacée' })
    .eq('id', scheduleItem.data[0].id);
  const site2 = await call(site, { query: { slug: weddingSlug } });
  check(
    'Le changement horaire est reflété dans le mini-site',
    JSON.stringify(site2.body?.schedule || []).includes('17:45'),
  );
}

suite('7 · Isolation entre prestataires');
const otherMember = await db
  .from('members')
  .insert({
    wedding_id: weddingId,
    user_id: 'autre-prestataire-uuid',
    email: `autre.${stamp}@exemple.fr`,
    name: 'Autre Prestataire',
    role: 'provider',
    provider_category: 'traiteur',
    status: 'active',
    permissions: {},
  })
  .select()
  .single();
await db.from('provider_missions').insert({
  wedding_id: weddingId,
  member_id: otherMember.data.id,
  provider_user_id: 'autre-prestataire-uuid',
  title: 'Menu traiteur (secret)',
  category: 'traiteur',
  status: 'confirmed',
  fee: 9999,
  documents: [],
  state: {},
});
await db.from('documents').insert({
  wedding_id: weddingId,
  provider_user_id: 'autre-prestataire-uuid',
  title: 'Contrat traiteur (privé)',
  kind: 'contrat',
  url: 'https://exemple.fr/contrat',
  visibility: 'team',
});

// Un second compte, uniquement prestataire : il vérifie le périmètre réduit.
const providerEmail = `prestataire.iso.${stamp}@exemple.fr`;
await anon.auth.signUp({ email: providerEmail, password: 'motdepasse123' });
const { data: providerSignIn } = await anon.auth.signInWithPassword({
  email: providerEmail,
  password: 'motdepasse123',
});
const providerToken = providerSignIn?.session?.access_token;
const providerUserId = (await anon.auth.getUser(providerToken)).data?.user?.id;

const providerInvite2 = await call(team, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'invite-provider',
    wedding_id: weddingId,
    email: providerEmail,
    name: 'Léa Isolée',
    category: 'photographe',
    mission: { title: 'Reportage isolé', fee: 1200 },
  },
});
await call(provider, {
  method: 'POST',
  headers: auth(providerToken),
  body: { action: 'accept-invite', token: providerInvite2.body?.invite?.token },
});

const proPayload = await call(provider, { headers: auth(providerToken) });
const leakedMission = (proPayload.body?.missions || []).find((mission) => mission.fee === 9999);
check('Les missions d’un autre prestataire sont invisibles', !leakedMission);
check(
  'Les honoraires d’un autre prestataire sont invisibles',
  !JSON.stringify(proPayload.body || {}).includes('Menu traiteur (secret)'),
);

const providerSpace = await call(space, { query: { wedding: weddingSlug }, headers: auth(providerToken) });
check('Le périmètre du prestataire est bien « provider »', providerSpace.body?.role === 'provider');
check(
  'Les documents privés d’un autre prestataire sont invisibles',
  !JSON.stringify(providerSpace.body?.documents || []).includes('Contrat traiteur (privé)'),
);
check('Le budget n’est jamais exposé au prestataire', (providerSpace.body?.budget || []).length === 0);
check(
  'Les convives ne sont pas exposés hors catégorie alimentaire',
  (providerSpace.body?.guests || []).length === 0,
);
const providerMember = await call(space, { query: { wedding: weddingSlug }, headers: auth(providerToken) });
check(
  'Seuls les mariés sont listés dans l’espace du prestataire',
  (providerMember.body?.members || []).every((member) => member.role === 'owner'),
);
const ownerSpace = await call(space, { query: { wedding: weddingSlug }, headers: auth(token) });
check('Les mariés voient l’ensemble de l’équipe', (ownerSpace.body?.members || []).length >= 2);

suite('8 · Brouillons & médias');
const draft = await call(studio, {
  method: 'POST',
  headers: auth(token),
  body: { resource: 'wedding', action: 'new', current: { partner_a: 'Brouillon', partner_b: 'Test' } },
});
const draftSlug = draft.body?.wedding?.slug;
const { data: draftRow } = await db.from('weddings').select('id').eq('slug', draftSlug).limit(1);
if (draftRow?.[0]) created.weddings.push(draftRow[0].id);
const draftAnon = await call(site, { query: { slug: draftSlug } });
check('Un brouillon reste inaccessible au public', draftAnon.statusCode === 404);
const draftOwner = await call(site, { query: { slug: draftSlug }, headers: auth(token) });
check('Un brouillon reste visible par les mariés', draftOwner.statusCode === 200);

const png =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const mediaUp = await call(upload, {
  method: 'POST',
  headers: auth(token),
  body: { fileName: 'recette.png', fileBase64: png, contentType: 'image/png' },
});
check('Téléversement de média', mediaUp.statusCode === 200 && Boolean(mediaUp.body?.url));
if (String(mediaUp.body?.url || '').includes('/api/media')) {
  const mediaId = new URL(`http://x${mediaUp.body.url}`).searchParams.get('id');
  if (mediaId) created.media.push(Number(mediaId));
}

suite('9 · Données personnelles : export & suppression');
const exportRes = await call(account, { headers: auth(token) });
check(
  'Export des données personnelles',
  exportRes.statusCode === 200 && Array.isArray(exportRes.body?.weddings),
  `${(exportRes.body?.weddings || []).length} mariage(s)`,
);
check(
  'L’export contient les sections et les invités',
  Array.isArray(exportRes.body?.sections) && Array.isArray(exportRes.body?.guests),
);

suite('10 · Lecture du profil professionnel public');
const { data: publicProfileRow } = await db
  .from('providers')
  .select('slug, published')
  .eq('user_id', await resolveUserId(token))
  .limit(1);
if (publicProfileRow?.[0]) {
  await db.from('providers').update({ published: true }).eq('slug', publicProfileRow[0].slug);
  const profileRes = await call(provider, { query: { slug: publicProfileRow[0].slug } });
  check('Le mini-site professionnel publié est accessible', profileRes.statusCode === 200);
  const unpublished = await call(provider, { query: { slug: 'profil-inexistant-xyz' } });
  check('Un profil inexistant renvoie 404', unpublished.statusCode === 404);
}

async function resolveUserId(jwt) {
  const { data } = await anon.auth.getUser(jwt);
  return data?.user?.id;
}

suite('11 · Écosystème universel : espaces, relations, publications');
const universeApi = (await import('../api/universe.js')).default;
if (signupToken) await call(universeApi, { headers: auth(signupToken) });

const catalog = await call(universeApi, { query: { action: 'catalog' } });
check('Catalogue des univers disponible', catalog.statusCode === 200 && catalog.body?.universes?.length >= 10);
check(
  'Les univers livrés sont annoncés comme opérationnels',
  catalog.body.universes.filter((universe) => universe.status === 'operational').length >= 2,
);
check(
  'Les univers non développés sont annoncés « en préparation »',
  catalog.body.universes
    .filter((universe) => universe.status !== 'operational')
    .every((universe) => universe.status === 'preview'),
);

const ecosystem = await call(universeApi, { headers: auth(token) });
check('Espace de travail personnel chargé', ecosystem.statusCode === 200 && Array.isArray(ecosystem.body?.workspaces));
check('Identité personnelle disponible', Boolean(ecosystem.body?.identity?.id));

const newWorkspace = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'workspace', title: 'Espace Recette', universe: 'portefeuille' },
});
check('Création d’un espace de travail', newWorkspace.statusCode === 201 && Boolean(newWorkspace.body?.slug));
const workspaceId = newWorkspace.body?.id;

const otherWorkspace = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: { action: 'workspace', id: workspaceId, patch: { title: 'Piraté' } },
});
check(
  'Un autre utilisateur ne peut pas modifier un espace',
  otherWorkspace.statusCode === 403,
  `HTTP ${otherWorkspace.statusCode}`,
);

const privatePublication = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'publication',
    workspace_id: workspaceId,
    title: 'Page privée',
    kind: 'page',
    content: { blocks: [{ type: 'text', title: 'Confidentiel', body: 'Ne pas publier.' }] },
    visibility: 'private',
  },
});
check('Publication privée créée', privatePublication.statusCode === 201);

const publicPublication = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'publication',
    workspace_id: workspaceId,
    title: 'Page publique',
    kind: 'page',
    content: { blocks: [{ type: 'text', title: 'Bienvenue', body: 'Page ouverte.' }] },
    visibility: 'public',
  },
});
check('Publication publique créée', publicPublication.statusCode === 201);

await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'workspace', id: workspaceId, patch: { published: true } },
});

const publicWorkspace = await call(universeApi, { query: { workspace: newWorkspace.body?.slug } });
const publicTitles = (publicWorkspace.body?.publications || []).map((publication) => publication.title);
check(
  'Une publication privée n’est jamais exposée publiquement',
  publicWorkspace.statusCode === 200 && !publicTitles.includes('Page privée'),
  publicTitles.join(', '),
);
check(
  'Une publication publique est exposée',
  publicTitles.includes('Page publique'),
);

const relation = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'relation',
    to_type: 'user',
    to_id: ecosystem.body?.identity?.id,
    relation: 'collaborateur',
    permissions: { scope: 'view' },
  },
});
check('Relation créée', relation.statusCode === 201);
if (relation.body?.id) await db.from('relations').delete().eq('id', relation.body.id);

const identity = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'identity', patch: { headline: 'Atelier de démonstration' } },
});
check('Identité personnelle mise à jour', identity.statusCode === 200 && identity.body?.headline === 'Atelier de démonstration');

const privateAgenda = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'agenda',
    workspace_id: workspaceId,
    title: 'Engagement confidentiel',
    starts_at: '2027-05-01T15:00:00Z',
    visibility: 'private',
  },
});
check('Entrée d’agenda privée créée', privateAgenda.statusCode === 201);
const publicAgenda = await call(universeApi, { query: { workspace: newWorkspace.body?.slug } });
check(
  'Une entrée d’agenda privée ne figure pas dans l’agenda public',
  !(publicAgenda.body?.agenda || []).some((entry) => entry.title === 'Engagement confidentiel'),
);

if (workspaceId) {
  await db.from('publications').delete().eq('workspace_id', workspaceId);
  await db.from('agenda_entries').delete().eq('workspace_id', workspaceId);
  await db.from('workspaces').delete().eq('id', workspaceId);
}

suite('12 · Sécurité : élévation de privilèges et usurpation');
const access = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'workspace', title: 'Espace À SÉCURISER', universe: 'portefeuille' },
});
const secureWorkspaceId = access.body?.id;
const secureSlug = access.body?.slug;

const escalation = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: {
    action: 'relation',
    to_type: 'workspace',
    to_id: secureWorkspaceId,
    relation: 'collaborateur',
    permissions: { scope: 'manage' },
  },
});
check(
  'Une relation vers un espace tiers ne peut pas être auto-attribuée',
  escalation.statusCode === 403 || (escalation.statusCode === 201 && escalation.body?.status === 'pending'),
  `HTTP ${escalation.statusCode} · statut ${escalation.body?.status}`,
);

// Relation vers une tierce personne : elle reste en attente d’acceptation.
const ownerIdentityId = (await call(universeApi, { headers: auth(token) })).body?.identity?.id;
const pendingRelation = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: {
    action: 'relation',
    to_type: 'user',
    to_id: ownerIdentityId,
    relation: 'collaborateur',
    permissions: { scope: 'view' },
  },
});
check(
  'Une relation vers une tierce personne reste en attente',
  pendingRelation.statusCode === 201 && pendingRelation.body?.status === 'pending',
  `statut ${pendingRelation.body?.status}`,
);

const escalationGrant = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: {
    action: 'grant',
    workspace_id: secureWorkspaceId,
    subject_type: 'user',
    subject_id: 1,
    scope: 'manage',
  },
});
check('Accorder une permission sur un espace non administré est refusé', escalationGrant.statusCode === 403);

const escalationUpdate = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: { action: 'workspace', id: secureWorkspaceId, patch: { title: 'Détourné' } },
});
check('Modifier un espace non administré est refusé', escalationUpdate.statusCode === 403);

const escalationPublish = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: {
    action: 'publication',
    workspace_id: secureWorkspaceId,
    title: 'Publication frauduleuse',
    visibility: 'public',
    content: {},
  },
});
check('Publier dans un espace non administré est refusé', escalationPublish.statusCode === 403);

const escalationAgenda = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: {
    action: 'agenda',
    workspace_id: secureWorkspaceId,
    title: 'Injection',
    visibility: 'public',
  },
});
check('Injecter une entrée dans un agenda non autorisé est refusé', escalationAgenda.statusCode === 403);

const impersonation = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: {
    action: 'activity',
    subject_type: 'user',
    subject_id: 999999,
    title: 'Activité usurpée',
  },
});
check(
  'Une activité ne peut pas être créée au nom d’un tiers',
  impersonation.statusCode === 201 && impersonation.body?.subject_id !== 999999,
  `subject_id ${impersonation.body?.subject_id}`,
);
if (impersonation.body?.id) {
  await db.from('activities').delete().eq('id', impersonation.body.id);
}

const acceptAsTarget = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'accept-relation', id: pendingRelation.body?.id },
});
check('La partie invitée peut accepter la relation', acceptAsTarget.statusCode === 200);

const acceptAgain = await call(universeApi, {
  method: 'POST',
  headers: auth(providerToken),
  body: { action: 'accept-relation', id: pendingRelation.body?.id },
});
check(
  'Accepter deux fois la même relation est refusé',
  acceptAgain.statusCode === 400 || acceptAgain.statusCode === 403,
  `HTTP ${acceptAgain.statusCode}`,
);

// Relation entre deux tiers : le fournisseur n’est pas partie prenante.
const { data: thirdIdentity } = await db.from('identities').select('id').eq('user_id', signupUserId).limit(1);
const thirdPartyRelation = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'relation',
    to_type: 'user',
    to_id: thirdIdentity?.[0]?.id,
    relation: 'collaborateur',
    permissions: { scope: 'view' },
  },
});
const revokeOther = await call(universeApi, {
  method: 'DELETE',
  headers: auth(providerToken),
  body: { resource: 'relation', id: thirdPartyRelation.body?.id },
});
check('Révoquer la relation d’un tiers est refusé', revokeOther.statusCode === 403);

if (pendingRelation.body?.id) {
  await db.from('relations').delete().eq('id', pendingRelation.body.id);
}
if (thirdPartyRelation.body?.id) {
  await db.from('relations').delete().eq('id', thirdPartyRelation.body.id);
}

if (secureWorkspaceId) {
  await db.from('relations').delete().eq('to_id', secureWorkspaceId).eq('to_type', 'workspace');
  await db.from('publications').delete().eq('workspace_id', secureWorkspaceId);
  await db.from('agenda_entries').delete().eq('workspace_id', secureWorkspaceId);
  await db.from('workspaces').delete().eq('id', secureWorkspaceId);
}

suite('13 · Confidentialité & invitations adressées');
const inviteWorkspace = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'workspace', title: 'Espace Invitations', universe: 'portefeuille' },
});
const inviteWorkspaceId = inviteWorkspace.body?.id;
const spaceInvite = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'invite',
    workspace_id: inviteWorkspaceId,
    email: 'destinataire.absent@exemple.fr',
    scope: 'view',
  },
});
check('Invitation d’espace créée', spaceInvite.statusCode === 201 && Boolean(spaceInvite.body?.token));
const acceptWrongAddress = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'accept-invite', token: spaceInvite.body?.token },
});
check(
  'Une invitation d’espace adressée à une autre adresse est refusée',
  acceptWrongAddress.statusCode === 403,
  `HTTP ${acceptWrongAddress.statusCode}`,
);

const wrongProviderInvite = await call(team, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'invite-provider',
    wedding_id: weddingId,
    email: 'prestataire.absent@exemple.fr',
    name: 'Prestataire Absent',
    category: 'photographe',
    mission: { title: 'Reportage' },
  },
});
const acceptWrongProvider = await call(provider, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'accept-invite', token: wrongProviderInvite.body?.invite?.token },
});
check(
  'Une invitation de prestataire adressée à une autre adresse est refusée',
  acceptWrongProvider.statusCode === 403,
  `HTTP ${acceptWrongProvider.statusCode}`,
);

if (inviteWorkspaceId) {
  await db.from('space_invitations').delete().eq('workspace_id', inviteWorkspaceId);
  await db.from('workspaces').delete().eq('id', inviteWorkspaceId);
}

// Organisation détenue par un tiers : aucune reprise du droit de gestion.
const foreignOrg = await db
  .from('organizations')
  .insert({
    owner_user_id: 'organisation-tiers',
    name: 'Organisation Tiers',
    slug: `org-tiers-${Date.now()}`,
    kind: 'association',
    universe: 'association',
    links: [],
    created_at: new Date().toISOString(),
  })
  .select()
  .single();
const foreignWorkspace = await call(universeApi, {
  method: 'POST',
  headers: auth(token),
  body: {
    action: 'workspace',
    title: 'Espace sur organization tierce',
    universe: 'portefeuille',
    organization_id: foreignOrg.data?.id,
  },
});
check(
  'Créer un espace sur une organisation non administrée est refusé',
  foreignWorkspace.statusCode === 403,
  `HTTP ${foreignWorkspace.statusCode}`,
);
await db.from('organizations').delete().eq('id', foreignOrg.data?.id);

// Charge utile publique : aucun identifiant interne, aucun e-mail.
const publicPayload = await call(universeApi, { query: { workspace: 'studio-lumiere' } });
const payloadText = JSON.stringify(publicPayload.body || {});
check(
  'La charge utile publique n’expose ni identifiant de compte, ni e-mail',
  !payloadText.includes('user_id') &&
    !payloadText.includes('owner_user_id') &&
    !payloadText.includes('@exemple.fr'),
);
check(
  'La charge utile publique n’expose pas les permissions internes',
  !payloadText.includes('permissions'),
);

/* ------------------------------- conclusion ------------------------------ */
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
fs.writeFileSync(path.join(root, 'docs', 'recette-results.json'), JSON.stringify(summary, null, 2));

console.log(`\n${summary.passed}/${summary.total} contrôles réussis, ${summary.failed} échec(s).`);
if (failed.length) {
  failed.forEach((failure) => console.log(`  ✗ [${failure.suite}] ${failure.label}`));
  process.exit(1);
}

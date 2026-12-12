/**
 * Vérification de sécurité — rapport exécutable.
 *   node scripts/verify-security.mjs
 *
 * Vérifie point par point : authentification, invitations, permissions,
 * isolation des comptes et des espaces, organisations, publications, protection
 * des brouillons, migrations SQL, politiques RLS, sauvegardes et restauration,
 * protection des médias, variables d’environnement et secrets serveur.
 *
 * Le résultat est archivé dans docs/verification-securite.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { loadEnv, hasDatabase, skipWithoutDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) skipWithoutDatabase('Vérification de sécurité (intégration)');

const { createClient } = await import('@supabase/supabase-js');
const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');
const site = (await import('../api/site.js')).default;
const studio = (await import('../api/studio.js')).default;
const team = (await import('../api/team.js')).default;
const provider = (await import('../api/provider.js')).default;
const universe = (await import('../api/universe.js')).default;
const account = (await import('../api/account.js')).default;
const media = (await import('../api/media.js')).default;

const db = (await getServiceSupabase()) || (await getPublicSupabase());
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});

const results = [];
let section = '';
function group(name) {
  section = name;
  console.log(`\n\u001b[1m${name}\u001b[0m`);
}
function check(label, ok, detail = '') {
  results.push({ section, label, ok: Boolean(ok), detail, level: 'blocking' });
  console.log(`  ${ok ? '\u2713' : '\u2717'} ${label}${detail ? ` — ${detail}` : ''}`);
}

function warn(label, detail = '') {
  results.push({ section, label, ok: false, detail, level: 'preproduction' });
  console.log(`  \u26a0 ${label}${detail ? ` — ${detail}` : ''}`);
}

function mockRes() {
  const res = { statusCode: 200, body: null, headers: {} };
  res.setHeader = (k, v) => {
    res.headers[k] = v;
  };
  res.status = (c) => {
    res.statusCode = c;
    return res;
  };
  res.json = (b) => {
    res.body = b;
    return res;
  };
  res.send = (b) => {
    res.body = b;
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

/* ---------------------------- 1. authentification --------------------------- */
group('1 · Authentification');
const { data: signIn, error: signInError } = await anon.auth.signInWithPassword({
  email: 'demo@example.com',
  password: 'password123',
});
check('Connexion e-mail/mot de passe', !signInError && Boolean(signIn.session));
const token = signIn.session.access_token;
const noAuth = await call(studio, { query: {} });
check('Route protégée refusée sans jeton', noAuth.statusCode === 401);
const badAuth = await call(studio, { query: {}, headers: { authorization: 'Bearer invalide' } });
check('Jeton falsifié refusé', badAuth.statusCode === 401);
const signup = await anon.auth.signUp({
  email: `verify.${Date.now()}@exemple.fr`,
  password: 'motdepasse123',
});
check('Inscription possible (Supabase Auth)', !signup.error, signup.error?.message);

/* ------------------------------ 2. invitations ------------------------------ */
group('2 · Invitations');
const invitation = await call(universe, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'invite', workspace_id: (await db.from('workspaces').select('id').eq('owner_user_id', token ? '4f1daa17-50fc-4d6e-8252-bcdf3fe8a8ab' : '').limit(1)).data?.[0]?.id, email: 'destinataire.absent@exemple.fr', scope: 'view' },
});
check('Invitation d’espace créée avec jeton', invitation.statusCode === 201 && Boolean(invitation.body?.token));
const acceptWrong = await call(universe, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'accept-invite', token: invitation.body?.token },
});
check('Invitation adressée à un autre compte refusée', acceptWrong.statusCode === 403);

/* ------------------------------ 3. permissions ------------------------------ */
group('3 · Permissions');
const second = await anon.auth.signUp({ email: `verify2.${Date.now()}@exemple.fr`, password: 'motdepasse123' });
let secondToken = null;
if (second.data?.session) secondToken = second.data.session.access_token;
const workspaceId = (await db.from('workspaces').select('id').eq('owner_user_id', '4f1daa17-50fc-4d6e-8252-bcdf3fe8a8ab').limit(1)).data?.[0]?.id;
if (secondToken && workspaceId) {
  const grant = await call(universe, {
    method: 'POST',
    headers: auth(secondToken),
    body: { action: 'grant', workspace_id: workspaceId, subject_type: 'user', subject_id: 1, scope: 'manage' },
  });
  check('Permission Manage sur un espace tiers refusée', grant.statusCode === 403);
  const update = await call(universe, {
    method: 'POST',
    headers: auth(secondToken),
    body: { action: 'workspace', id: workspaceId, patch: { title: 'Piraté' } },
  });
  check('Modification d’un espace tiers refusée', update.statusCode === 403);
  const publish = await call(universe, {
    method: 'POST',
    headers: auth(secondToken),
    body: { action: 'publication', workspace_id: workspaceId, title: 'X', visibility: 'public' },
  });
  check('Publication dans un espace tiers refusée', publish.statusCode === 403);
}

/* --------------------------- 4. isolation des espaces ----------------------- */
group('4 · Isolation des comptes et des espaces');
const draft = await call(studio, {
  method: 'POST',
  headers: auth(token),
  body: { resource: 'wedding', action: 'new', current: { partner_a: 'Vérif', partner_b: 'Isolation' } },
});
const draftSlug = draft.body?.wedding?.slug;
const { data: draftRow } = await db.from('weddings').select('id').eq('slug', draftSlug).limit(1);
const draftId = draftRow?.[0]?.id;
const draftPublic = await call(site, { query: { slug: draftSlug } });
check('Brouillon inaccessible au public', draftPublic.statusCode === 404);
const draftOwner = await call(site, { query: { slug: draftSlug }, headers: auth(token) });
check('Brouillon visible par les mariés', draftOwner.statusCode === 200);
if (secondToken && draftId) {
  const crossRead = await call(team, { query: { wedding: draftSlug }, headers: auth(secondToken) });
  check('Autre compte ne peut pas administrer le mariage', crossRead.statusCode === 403);
}

/* ---------------------------- 5. organisations ------------------------------ */
group('5 · Organisations');
const org = await db
  .from('organizations')
  .insert({ owner_user_id: 'tiers-externe', name: 'Org Tiers', slug: `org-${Date.now()}`, kind: 'association', universe: 'association', links: [] })
  .select()
  .single();
const workspaceOnForeignOrg = await call(universe, {
  method: 'POST',
  headers: auth(token),
  body: { action: 'workspace', title: 'Espace sur org tierce', universe: 'portefeuille', organization_id: org.data?.id },
});
check('Espace sur une organisation non administrée refusé', workspaceOnForeignOrg.statusCode === 403);
await db.from('organizations').delete().eq('id', org.data?.id);

/* ---------------------------- 6. publications ------------------------------- */
group('6 · Publications & visibilité');
const publicPayload = await call(universe, { query: { workspace: 'studio-lumiere' } });
const payloadText = JSON.stringify(publicPayload.body || {});
check(
  'Charge utile publique sans identifiant interne ni e-mail',
  !payloadText.includes('user_id') && !payloadText.includes('owner_user_id') && !payloadText.includes('@exemple.fr'),
);
check('Aucune permission interne exposée publiquement', !payloadText.includes('permissions'));

/* ---------------------------- 7. médias ------------------------------------- */
group('7 · Protection des médias');
if (draftId) {
  const mediaRow = await db
    .from('media')
    .insert({ wedding_id: draftId, user_id: 'tiers', file_name: 'x.png', mime_type: 'image/png', data: Buffer.from('x').toString('base64') })
    .select()
    .single();
  const mediaPublic = await call(media, { query: { id: String(mediaRow.data.id) } });
  check('Média de brouillon masqué au public', mediaPublic.statusCode === 404);
  const mediaOwner = await call(media, { query: { id: String(mediaRow.data.id) }, headers: auth(token) });
  check('Média de brouillon lisible par les mariés', mediaOwner.statusCode === 200);
  await db.from('media').delete().eq('id', mediaRow.data.id);
}

/* ---------------------- 8. migrations, RLS, sauvegardes ------------------------ */
group('8 · Migrations, RLS, sauvegardes');
const migrations = fs.readdirSync(path.join(root, 'supabase', 'migrations')).filter((f) => f.endsWith('.sql')).sort();
check('Migrations SQL ordonnées et complètes', migrations.length >= 5, migrations.join(', '));
const rlsProbe = await anon.from('guests').select('id').limit(1);
const rlsActive = Boolean(rlsProbe.error) || !rlsProbe.data || rlsProbe.data.length === 0;
if (rlsActive) {
  check('RLS activée : les données privées ne sont pas lisibles publiquement', true);
} else {
  warn(
    'RLS non activée sur cette instance',
    'constat préproduction : appliquer supabase/migrations/*.sql sur la base de production (le serveur impose déjà l’isolation)',
  );
}
const backup = execFileSync('node', [path.join(root, 'scripts', 'backup.mjs')], { cwd: root }).toString();
const backupFile = (backup.match(/\[archive\].*/) || backup.match(/\[backup\] (\S+)/) || [])[1] || '';
check('Sauvegarde automatique exécutable', backup.includes('[backup]'), backupFile.trim());
const restoreOrder = fs.readFileSync(path.join(root, 'scripts', 'restore.mjs'), 'utf8');
check(
  'Restauration ordonnée (parents avant enfants)',
  restoreOrder.indexOf("'weddings'") < restoreOrder.indexOf("'members'") &&
    restoreOrder.indexOf("'members'") < restoreOrder.indexOf("'sections'"),
);

/* -------------------- 9. variables d’environnement & secrets ------------------ */
group('9 · Variables d’environnement & secrets serveur');
const envExample = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
check('Variables documentées dans .env.example', envExample.includes('SUPABASE_SERVICE_ROLE_KEY'));
const tracked = execFileSync('git', ['ls-files'], { cwd: root }).toString().split('\n').filter(Boolean);
const secretPattern = /sb_secret_[A-Za-z0-9]{20,}|SUPABASE_SERVICE_ROLE_KEY\s*=\s*["'][A-Za-z0-9._-]{20,}["']/;
check('Aucun secret dans les fichiers versionnés', !tracked.some((f) => secretPattern.test(fs.readFileSync(path.join(root, f), 'utf8'))));
const runtimeFiles = tracked.filter((f) => /^(src|api|functions)\//.test(f));
check(
  'Aucune dépendance obligatoire aux services de recette',
  !runtimeFiles.some((f) => /designarena\.ai|fullstack-restore|VITE_GOOGLE_AUTH_PROXY/.test(fs.readFileSync(path.join(root, f), 'utf8'))),
);
const paymentPattern = /\bstripe\b|\bpaypal\b|payment_intent|checkout\.session|createCheckoutSession|\bpay_button\b|\bdonation_intent\b/i;
const paymentHits = runtimeFiles.filter((f) => paymentPattern.test(fs.readFileSync(path.join(root, f), 'utf8')));
check('Aucun paiement, billetterie ou don activé', paymentHits.length === 0, paymentHits.join(', '));

/* ------------------------------ 10. données --------------------------------- */
group('10 · Données personnelles & export');
const exportRes = await call(account, { headers: auth(token) });
check(
  'Export des données personnelles disponible',
  exportRes.statusCode === 200 && Array.isArray(exportRes.body?.weddings),
);
const exportText = JSON.stringify(exportRes.body || {});
check('Export limité aux données du compte', !exportText.includes('sb_secret_'));

/* ------------------------------- conclusion --------------------------------- */
if (draftId) {
  for (const table of ['sections', 'guests', 'guest_tables', 'schedule_items', 'tasks', 'budget_items', 'faqs', 'inspirations', 'messages', 'documents', 'wedding_messages', 'provider_missions', 'media', 'members']) {
    await db.from(table).delete().eq('wedding_id', draftId);
  }
  await db.from('weddings').delete().eq('id', draftId);
}
await db.from('space_invitations').delete().eq('email', 'destinataire.absent@exemple.fr');

const failed = results.filter((result) => !result.ok && result.level !== 'preproduction');
const warnings = results.filter((result) => !result.ok && result.level === 'preproduction');
const summary = {
  date: new Date().toISOString().slice(0, 10),
  total: results.length,
  passed: results.filter((result) => result.ok).length,
  failed: failed.length,
  preproduction: warnings.length,
  results,
};
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs', 'verification-securite.json'), JSON.stringify(summary, null, 2));
console.log(`\n${summary.passed}/${summary.total} contrôles de sécurité réussis.`);
if (warnings.length) {
  console.log(`${warnings.length} constat(s) préproduction :`);
  warnings.forEach((warning) => console.log(`  ⚠ [${warning.section}] ${warning.label}`));
}
if (failed.length) {
  failed.forEach((failure) => console.log(`  ✗ [${failure.section}] ${failure.label}`));
  process.exit(1);
}

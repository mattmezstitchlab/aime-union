/**
 * Test des endpoints via l’entrée Cloudflare Pages (functions/api/[route].js).
 *
 *   node scripts/test-cloudflare.mjs
 *
 * On simule le runtime Pages (Request/Response) afin de vérifier que
 * l’adaptateur branche bien TOUTES les routes — et pas seulement les
 * quatre historiques.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { loadEnv, hasDatabase, skipWithoutDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) skipWithoutDatabase('Adaptateur Cloudflare (intégration)');

const { createClient } = await import('@supabase/supabase-js');
const mod = await import('../functions/api/[route].js');

const results = [];
function check(label, ok, detail = '') {
  results.push({ label, ok });
  console.log(`  ${ok ? '\u2713' : '\u2717'} ${label}${detail ? ` — ${detail}` : ''}`);
}

async function call(path, options = {}) {
  const url = `https://union.pages.dev${path}`;
  const request = new Request(url, {
    method: options.method || 'GET',
    headers: options.headers || {},
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  return mod.onRequest({ request, env: process.env, params: {}, waitUntil: () => {} });
}

console.log('\n\u001b[1mAdaptateur Cloudflare Pages — routage\u001b[0m');

const known = ['site', 'studio', 'upload', 'media', 'provider', 'team', 'wedding-space', 'account', 'universe'];
for (const route of known) {
  const response = await call(`/api/${route}`);
  const unauthorized = response.status === 401 || response.status === 403 || response.status === 400;
  check(`/api/${route} est branché`, response.status !== 404, `HTTP ${response.status}`);
  void unauthorized;
}

const unknown = await call('/api/inexistant');
check('Route inconnue → 404 JSON', unknown.status === 404);

const catalog = await call('/api/universe?action=catalog');
const catalogJson = await catalog.json();
check(
  'Catalogue des univers servi par l’adaptateur',
  catalog.status === 200 && Array.isArray(catalogJson.universes) && catalogJson.universes.length >= 10,
);

const site = await call('/api/site?slug=camille-etienne-2027');
const siteJson = await site.json();
check('Mini-site public servi par l’adaptateur', site.status === 200 && Array.isArray(siteJson.sections));

const noAuth = await call('/api/studio');
check('Route authentifiée refusée sans jeton', noAuth.status === 401, `HTTP ${noAuth.status}`);

const { data: signIn } = await createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false } },
).auth.signInWithPassword({ email: 'demo@example.com', password: 'password123' });

const auth = { Authorization: `Bearer ${signIn.session.access_token}` };
const team = await call('/api/team?wedding=camille-etienne-2027', { headers: auth });
const teamJson = await team.json();
check('Équipe accessible avec jeton via l’adaptateur', team.status === 200 && Array.isArray(teamJson.members));

const provider = await call('/api/provider', { headers: auth });
check('Espace professionnel accessible via l’adaptateur', provider.status === 200);

const universe = await call('/api/universe', { headers: auth });
const universeJson = await universe.json();
check('Écosystème accessible via l’adaptateur', universe.status === 200 && Boolean(universeJson.identity));

const post = await call('/api/wedding-space', {
  method: 'POST',
  headers: { ...auth, 'Content-Type': 'application/json' },
  body: { action: 'message', wedding: 'camille-etienne-2027', body: 'Test adaptateur Cloudflare' },
});
check('Écriture via l’adaptateur (POST JSON)', post.status === 201 || post.status === 400, `HTTP ${post.status}`);

if (post.status === 201) {
  const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');
  const db = (await getServiceSupabase()) || (await getPublicSupabase());
  await db.from('messages').delete().eq('body', 'Test adaptateur Cloudflare');
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} contrôles Cloudflare réussis.`);
if (failed.length) process.exit(1);

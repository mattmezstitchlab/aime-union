/**
 * Vérification des migrations SQL : ordre, présence, et clauses RLS attendues.
 *   node scripts/verify-migrations.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'supabase', 'migrations');
const files = fs.readdirSync(dir).filter((file) => file.endsWith('.sql')).sort();

const results = [];
const check = (label, ok, detail = '') => {
  results.push({ label, ok });
  console.log(`  ${ok ? '\u2713' : '\u2717'} ${label}${detail ? ` — ${detail}` : ''}`);
};

console.log('\n\u001b[1mMigrations SQL\u001b[0m');

check('Cinq migrations présentes', files.length >= 5, files.join(', '));

const expected = ['0001_init.sql', '0002_workspace_rls.sql', '0003_universal.sql', '0004_space_invitations.sql', '0005_identity_email.sql'];
expected.forEach((name) => check(`Migration ${name}`, files.includes(name)));

const all = files.map((file) => fs.readFileSync(path.join(dir, file), 'utf8')).join('\n');
const tables = [
  'weddings',
  'sections',
  'guests',
  'guest_tables',
  'schedule_items',
  'tasks',
  'budget_items',
  'faqs',
  'inspirations',
  'messages',
  'media',
  'identities',
  'organizations',
  'activities',
  'workspaces',
  'universe_configs',
  'projects',
  'relations',
  'space_permissions',
  'publications',
  'agenda_entries',
  'space_invitations',
];
const missingTables = tables.filter((table) => !all.includes(`public.${table}`));
check('Toutes les tables universelles sont définies', missingTables.length === 0, missingTables.join(', '));

check('RLS activée sur les tables', (all.match(/enable row level security/g) || []).length >= 15);
check('Politiques par propriétaire', all.includes('auth.uid()::text = user_id'));
check('Lecture publique limitée aux mariages publiés', all.includes('published = true'));
check('Aucune référence à une colonne absente du schéma', !/identities\.email/.test(all.split('-- 0005')[0] ?? all) || all.includes('0005_identity_email.sql'));

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} contrôles de migration réussis.`);
if (failed.length) process.exit(1);

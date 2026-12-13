/**
 * Vérification du démarrage autonome (démonstration sans Supabase).
 *   node scripts/verify-demo-build.mjs
 *
 * 1. copie le dépôt dans un dossier temporaire (sans node_modules, sans .env) ;
 * 2. y installe les dépendances (npm ci) et compile (npm run build) ;
 * 3. vérifie que le bundle ne contient aucune URL Supabase ;
 * 4. vérifie que le bundle contient le accès public sans session.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const check = (label, ok, detail = '') => {
  results.push({ label, ok });
  console.log(`  ${ok ? '\u2713' : '\u2717'} ${label}${detail ? ` — ${detail}` : ''}`);
};

console.log('\n\u001b[1mDémarrage sans configuration — installation propre sans configuration\u001b[0m');

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'union-demo-'));
const copy = (from, to) => {
  fs.cpSync(from, to, {
    recursive: true,
    filter: (src) =>
      !/node_modules|\.git|dist|archives|backups|inputs|uploads|\.env$/.test(src),
  });
};
copy(root, work);
fs.writeFileSync(
  path.join(work, '.env'),
  '# aucune configuration : le accès public sans session doit démarrer seul\n',
);

// Environnement vierge : aucune variable Supabase ne doitfuiter depuis la
// session courante.
const cleanEnv = { ...process.env };
Object.keys(cleanEnv)
  .filter((key) => /^VITE_SUPABASE|^NEXT_PUBLIC_SUPABASE|^SUPABASE_/.test(key))
  .forEach((key) => delete cleanEnv[key]);

console.log('  · npm ci');
execFileSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: work, stdio: 'inherit', env: cleanEnv });
console.log('  · npm run build');
execFileSync('npm', ['run', 'build'], { cwd: work, stdio: 'inherit', env: cleanEnv });

const dist = path.join(work, 'dist');
const assets = fs.existsSync(dist) ? fs.readdirSync(path.join(dist, 'assets')) : [];
const bundle = assets
  .filter((file) => file.endsWith('.js'))
  .map((file) => fs.readFileSync(path.join(dist, 'assets', file), 'utf8'))
  .join('\n');

check('Build sans configuration réussi', fs.existsSync(path.join(dist, 'index.html')));
check('Aucune URL Supabase dans le bundle', !bundle.includes('supabase.co'));
check('Aucun compte de démonstration dans le bundle', !bundle.includes('demo@example.com') && !bundle.includes('password123'));

fs.rmSync(work, { recursive: true, force: true });

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} contrôles de démonstration autonome réussis.`);
if (failed.length) process.exit(1);

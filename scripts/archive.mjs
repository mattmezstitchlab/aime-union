/**
 * Archive ZIP complète des sources (sans secrets, sans dépendances).
 *   node scripts/archive.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const stamp = new Date().toISOString().slice(0, 10);
const outDir = path.join(root, 'archives');
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `union-v${pkg.version}-source-${stamp}.zip`);

const excludes = [
  '-x',
  'node_modules/*',
  'dist/*',
  '.git/*',
  '.vercel/*',
  '.wrangler/*',
  'archives/*',
  'backups/*',
  'inputs/*',
  'uploads/*',
  '.env',
  '.env.local',
  '.env.development',
  '.env.production',
  '.env.*.local',
  '.agon-env/*',
  '.agon-writes/*',
  'docs/captures/*',
];

execFileSync('zip', ['-r', '-q', out, '.', ...excludes], { cwd: root, stdio: 'inherit' });

const size = (fs.statSync(out).size / 1024 / 1024).toFixed(1);
const entries = execFileSync('unzip', ['-Z1', out], { cwd: root }).toString().trim().split('\n').length;
console.log(`[archive] ${path.relative(root, out)} — ${entries} entrées · ${size} Mo`);
console.log('[archive] Sources, migrations, tests et documentation inclus. Aucun secret, aucune dépendance.');

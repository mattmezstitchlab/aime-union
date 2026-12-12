/**
 * Build autonome : compile sans aucune variable Supabase ni Arena.
 *   node scripts/build-clean.mjs
 *
 * Le bundle produit ne contient donc aucune URL de base de données : il
 * fonctionne en mode démonstration, hors ligne.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const env = { ...process.env };
Object.keys(env)
  .filter((key) => /^VITE_SUPABASE|^NEXT_PUBLIC_SUPABASE|^SUPABASE_|^FULLSTACK_/.test(key))
  .forEach((key) => delete env[key]);

// Dossier d’environnement vide : aucun .env local n’est lu par Vite.
const emptyEnvDir = fs.mkdtempSync(path.join(os.tmpdir(), 'union-env-'));
env.UNION_ENV_DIR = emptyEnvDir;

execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', env });
fs.rmSync(emptyEnvDir, { recursive: true, force: true });

const assets = fs.readdirSync(path.join(root, 'dist', 'assets'));
const bundle = assets
  .filter((file) => file.endsWith('.js'))
  .map((file) => fs.readFileSync(path.join(root, 'dist', 'assets', file), 'utf8'))
  .join('\n');

const leaks = /supabase\.co|designarena\.ai|rrweb/.test(bundle);
console.log(
  leaks
    ? '[build:clean] ÉCHEC — le bundle contient une URL externe.'
    : '[build:clean] OK — bundle autonome (aucune URL Supabase ni Arena).',
);
if (leaks) process.exit(1);

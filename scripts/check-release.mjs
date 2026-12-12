/**
 * Contrôles de release — vérifie que le dépôt est publiable tel quel.
 *   node scripts/check-release.mjs
 *
 * Vérifie : package.json, lockfile, compilation TypeScript, build Vite,
 * configuration Wrangler, Pages Functions, routes API, variables
 * d’environnement, secrets serveur, GitHub Actions, migrations Supabase,
 * README et guides — et l’absence de dépendance aux services de recette.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];

function check(label, ok, detail = '') {
  results.push({ label, ok, detail });
  console.log(`  ${ok ? '\u2713' : '\u2717'} ${label}${detail ? ` — ${detail}` : ''}`);
}

function read(file) {
  try {
    return fs.readFileSync(path.join(root, file), 'utf8');
  } catch {
    return '';
  }
}

console.log('\n\u001b[1mRelease — dépôt, build et hébergement\u001b[0m');

const pkg = JSON.parse(read('package.json'));
check('package.json valide', Boolean(pkg.name && pkg.version), `${pkg.name}@${pkg.version}`);
check('Lockfile présent', fs.existsSync(path.join(root, 'package-lock.json')));
check('Commande de compilation standard', pkg.scripts?.build?.includes('tsc -b') && pkg.scripts?.build?.includes('vite build'), pkg.scripts?.build);
check('Configuration TypeScript présente', fs.existsSync(path.join(root, 'tsconfig.app.json')));
check('Configuration Vite présente', fs.existsSync(path.join(root, 'vite.config.ts')));
check('Build présent (dist/index.html)', fs.existsSync(path.join(root, 'dist', 'index.html')));

const wrangler = read('wrangler.toml');
check('wrangler.toml présent', Boolean(wrangler));
check('Wrangler : dossier de sortie dist', wrangler.includes('pages_build_output_dir = "dist"'));
check('Wrangler : compatibilité nodejs_compat', wrangler.includes('nodejs_compat'));
check('Wrangler : nom de projet', wrangler.includes('name = "union'));

const functionsFile = read('functions/api/[route].js');
const apiFiles = fs
  .readdirSync(path.join(root, 'api'))
  .filter((file) => file.endsWith('.js') && !file.startsWith('_'))
  .map((file) => file.replace(/\.js$/, ''));
const missingInFunctions = apiFiles.filter((route) => !functionsFile.includes(`'${route}'`) && !functionsFile.includes(`${route},`));
check(
  'Pages Functions branche toutes les routes API',
  missingInFunctions.length === 0,
  `${apiFiles.length} routes · manquantes : ${missingInFunctions.join(', ') || 'aucune'}`,
);
check(
  'Chaque route API exporte un handler',
  apiFiles.every((route) => /export default async function handler/.test(read(`api/${route}.js`))),
);

const envExample = read('.env.example');
check('Variables d’environnement documentées', envExample.includes('NEXT_PUBLIC_SUPABASE_URL') && envExample.includes('SUPABASE_SERVICE_ROLE_KEY'));
check(
  'Aucun secret en clair dans .env.example',
  !/sb_secret_[A-Za-z0-9]{20,}/.test(envExample) && !/SUPABASE_SERVICE_ROLE_KEY\s*=\s*["'][A-Za-z0-9._-]{20,}["']/.test(envExample),
);

const tracked = execFileSync('git', ['ls-files'], { cwd: root }).toString().split('\n').filter(Boolean);
const secretPattern = /sb_secret_[A-Za-z0-9]{20,}|SUPABASE_SERVICE_ROLE_KEY\s*=\s*["'][A-Za-z0-9._-]{20,}["']/;
const secretHits = tracked.filter((file) => secretPattern.test(read(file)));
check('Aucun secret dans les fichiers versionnés', secretHits.length === 0, secretHits.join(', '));

// Dépendances *exécutables* aux services de recette : ni le code ni la
// configuration ne doivent imposer un service externe. Les fichiers de
// déploiement (vercel.json, wrangler.toml) peuvent pointer une instance de
// démonstration — l’application reste déployable sans elle.
const RUNTIME = /^(src|api|functions)\//;
const arenaHits = tracked.filter(
  (file) =>
    RUNTIME.test(file) &&
    /designarena\.ai|fullstack-restore|VITE_GOOGLE_AUTH_PROXY/.test(read(file)),
);
check(
  'Aucune dépendance obligatoire aux services de recette',
  arenaHits.length === 0,
  arenaHits.join(', '),
);

const distFiles = fs.existsSync(path.join(root, 'dist')) ? walk(path.join(root, 'dist')) : [];
const distLeak = distFiles.filter((file) => secretPattern.test(fs.readFileSync(file, 'utf8')));
check('Aucun secret dans le bundle front', distLeak.length === 0, distLeak.join(', '));

const migrations = fs
  .readdirSync(path.join(root, 'supabase', 'migrations'))
  .filter((file) => file.endsWith('.sql'))
  .sort();
check('Migrations Supabase complètes', migrations.length >= 5, `${migrations.length} migrations`);

const workflows = fs.readdirSync(path.join(root, '.github', 'workflows')).filter((file) => file.endsWith('.yml'));
check('GitHub Actions présents', workflows.length >= 3, workflows.join(', '));
check(
  'La publication est bloquée si un test échoue',
  workflows.some((file) => /npm run test:(all|integration)/.test(read(`.github/workflows/${file}`))),
);

check('README présent', read('README.md').length > 500);
check(
  'Le démarrage sans configuration est prévu (démo autonome)',
  read('src/lib/supabase.ts').includes('isSupabaseConfigured') &&
    read('src/contexts/AuthContext.tsx').includes('isSupabaseConfigured'),
);
check(
  'Les scripts n’exigent plus de fichier .env',
  read('scripts/_env.mjs').includes('loadEnv') &&
    tracked.filter((f) => f.startsWith('scripts/') && f.endsWith('.mjs')).every((f) => !/readFileSync\(path\.join\(root, '\.env'\)/.test(read(f))),
);
check(
  'Workflows de déploiement séparés (démo autonome / préproduction)',
  fs.existsSync(path.join(root, '.github', 'workflows', 'deploy-demo.yml')) &&
    fs.existsSync(path.join(root, '.github', 'workflows', 'deploy-preprod.yml')),
);
check('Guide d’installation / déploiement présent', fs.existsSync(path.join(root, 'docs', 'DEPLOIEMENT.md')));
check('Documentation de l’écosystème présente', fs.existsSync(path.join(root, 'docs', 'ECOSYSTEME.md')));
// Les archives sont volontairement hors dépôt : leur présence n'est pas exigée.
const archivesDir = path.join(root, 'archives');
const archiveFiles = fs.existsSync(archivesDir)
  ? fs.readdirSync(archivesDir).filter((file) => file.endsWith('.zip'))
  : [];
check('Archives hors dépôt (non versionnées)', !tracked.some((file) => file.startsWith('archives/')));

const indexHtml = read('index.html');
check(
  'Aucun script Arena dans index.html',
  !/data-arena|rrweb|data-element-picker|designarena\.ai/.test(indexHtml),
);
check(
  'Aucune URL de recette (Vercel/Arena) dans les métadonnées',
  !/e1uk01\.vercel\.app|designarena\.ai/.test(indexHtml + read('public/sitemap.xml') + read('public/robots.txt') + read('public/site.webmanifest')),
);
check(
  'Le bundle compilé ne contient aucune URL Supabase',
  distFiles.length === 0 ||
    !distFiles.some((file) => /supabase\.co/.test(fs.readFileSync(file, 'utf8'))),
);
check(
  'Aucune requête externe (polices auto-hébergées)',
  distFiles.length === 0 ||
    !distFiles.some((file) => /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr/.test(fs.readFileSync(file, 'utf8'))),
);
check(
  'Polices embarquées localement',
  fs.existsSync(path.join(root, 'public', 'fonts')) &&
    fs.readdirSync(path.join(root, 'public', 'fonts')).filter((f) => f.endsWith('.woff2')).length > 0,
);
const sourceArchive = archiveFiles.find((file) => file.includes('source'));
if (sourceArchive) {
  const listing = execFileSync('unzip', ['-Z1', path.join(archivesDir, sourceArchive)], { cwd: root }).toString();
  check(
    'L’archive source contient .env.example (sans secret)',
    listing.split('\n').some((entry) => entry.endsWith('.env.example')),
  );
  check(
    'L’archive source ne contient ni sauvegarde, ni archive, ni dépendance',
    !listing.split('\n').some((entry) => /^(backups|archives|node_modules)\//.test(entry)),
  );
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} contrôles de release réussis.`);
if (failed.length) {
  failed.forEach((failure) => console.log(`  ✗ ${failure.label}`));
  process.exit(1);
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

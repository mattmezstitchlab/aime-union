import fs from 'node:fs';
import path from 'node:path';

/**
 * Chargement d’environnement tolérant.
 *
 * 1. les variables déjà injectées (GitHub Actions, CI, conteneur) sont conservées ;
 * 2. un fichier .env local, s’il existe, complète les variables manquantes ;
 * 3. sinon, l’environnement reste simplement vide : aucun script ne plante.
 *
 * Les tests qui exigent une base signalent « SKIP » plutôt que d’échouer.
 */
export function loadEnv(root) {
  const envPath = path.join(root, '.env');
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8')
      .split('\n')
      .forEach((line) => {
        const match = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
        if (!match) return;
        const key = match[1];
        const value = match[2].trim().replace(/^["']|["']$/g, '');
        if (!process.env[key]) process.env[key] = value;
      });
  }
  return process.env;
}

export function hasDatabase() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function skipWithoutDatabase(label) {
  console.log(`\n\u001b[33m⏭  ${label} — ignoré (aucune base configurée)\u001b[0m`);
  console.log('    Renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY pour exécuter cette suite.');
  process.exit(process.env.UNION_REQUIRE_INTEGRATION==='1'?1:0);
}

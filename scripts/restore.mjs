/**
 * Restauration vérifiée d’une sauvegarde chiffrée.
 *   node scripts/restore.mjs backups/union-....enc.json [--dry-run]
 *
 * Par défaut : simulation complète (déchiffrement, contrôle des tables, contrôle
 * du nombre de lignes) sans écriture. Avec --apply : réimport réel, dans
 * l’ordre des clés étrangères.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { loadEnv, hasDatabase, skipWithoutDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) skipWithoutDatabase('Restauration vérifiée');

const { TABLES, decryptPayload } = await import('./backup.mjs');

const file = process.argv[2];
const apply = process.argv.includes('--apply');

if (!file) {
  console.error('Usage : node scripts/restore.mjs <fichier.enc.json> [--apply]');
  process.exit(1);
}

const secret = process.env.UNION_BACKUP_KEY || process.env.BACKUP_PASSPHRASE;
if (!secret) {
  console.error('[restore] UNION_BACKUP_KEY (ou BACKUP_PASSPHRASE) est requis.');
  process.exit(1);
}

const envelope = JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8'));
let payload;
try {
  payload = decryptPayload(envelope, secret);
} catch (err) {
  console.error('[restore] Déchiffrement impossible : passphrase erronée ou fichier altéré.');
  process.exit(1);
}

console.log(`[restore] archive créée le ${envelope.created_at}`);
const problems = [];

for (const table of TABLES) {
  const rows = payload.tables?.[table];
  if (!rows) continue;
  const expected = payload.manifest?.tables?.[table];
  if (expected !== undefined && expected !== rows.length) {
    problems.push(`${table} : ${rows.length} lignes pour ${expected} attendues`);
  }
  console.log(`  · ${table} : ${rows.length} ligne(s)`);
}

if (problems.length) {
  console.error('[restore] Incohérences détectées :');
  problems.forEach((problem) => console.error(`   - ${problem}`));
  process.exit(1);
}

if (!apply) {
  console.log('[restore] simulation réussie (--apply pour écrire).');
  process.exit(0);
}

const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');
const db = (await getServiceSupabase()) || (await getPublicSupabase());

for (const table of TABLES) {
  const rows = payload.tables?.[table];
  if (!rows || !rows.length) continue;
  const { error } = await db.from(table).insert(rows);
  if (error) {
    console.error(`[restore] ${table} : ${error.message}`);
    process.exit(1);
  }
  console.log(`  ↳ ${table} : ${rows.length} ligne(s) restaurée(s)`);
}
console.log('[restore] restauration terminée.');

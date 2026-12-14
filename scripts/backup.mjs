/**
 * Export logique chiffré des 27 tables historiques, non transactionnel.
 *   node scripts/backup.mjs
 *
 * - toutes les tables (mariage + univers) ;
 * - pagination par blocs de 500 lignes ;
 * - chiffrement réel AES-256-GCM (clé dérivée par scrypt à partir de
 *   UNION_BACKUP_KEY ou BACKUP_PASSPHRASE) ;
 * - manifeste des tables et du nombre de lignes.
 *
 * Le fichier produit contient des données personnelles : il ne doit jamais
 * être versionné (backups/ est ignoré par git et par .vercelignore).
 */
import {TABLES,encryptPayload,validateBackup} from './_backup-codec.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { loadEnv, hasDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) throw Error('Base requise pour export.');
if(process.env.UNION_BACKUP_MAINTENANCE_CONFIRMED!=='1')throw Error('Export logique non transactionnel : confirmer une base de recette ou une fenêtre sans écritures.');

const { getServiceSupabase } = await import('../api/_supabase.js');
const db = await getServiceSupabase();
if(!db)throw Error('Clé serveur requise pour sauvegarde.');

/** Ordre d’export : parents avant enfants (FK). */
const PAGE = 500;

function passphrase() {
  const value = process.env.UNION_BACKUP_KEY || process.env.BACKUP_PASSPHRASE;
  if (!value) {
    console.error(
      '[backup] UNION_BACKUP_KEY (ou BACKUP_PASSPHRASE) est requis : la sauvegarde est chiffrée.',
    );
    process.exit(1);
  }
  return value;
}

async function exportTable(table) {
  const rows = [];
  let from = 0;
  for (;;) {
    const { data, error } = await db.from(table).select('*').order('id').range(from, from + PAGE - 1);
    if (error) throw new Error(`${table} : ${error.message}`);
    rows.push(...(data || []));
    if (!data || data.length < PAGE) break;
    from += PAGE;
  }
  return rows;
}

const secret = passphrase();
const tables = {};
const counts = {};

for (const table of TABLES) {
  tables[table] = await exportTable(table);
  counts[table] = tables[table].length;
}

validateBackup({tables,counts});
const envelope = {
  ...encryptPayload({ tables, counts }, secret),
  created_at: new Date().toISOString(),
  manifest: { tables: counts, total: Object.values(counts).reduce((sum, n) => sum + n, 0) },
};

const outDir = path.join(root, 'backups');
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const out = path.join(outDir, `union-${stamp}.enc.json`);
fs.writeFileSync(out, JSON.stringify(envelope, null, 2),{mode:0o600,flag:'wx'});

console.log(`[backup] ${path.relative(root, out)}`);
console.log(
  `[backup] ${Object.entries(counts)
    .map(([table, count]) => `${table}: ${count}`)
    .join(' · ')}`,
);
console.log('[backup] Chiffrement AES-256-GCM (scrypt). Le fichier contient des données personnelles.');

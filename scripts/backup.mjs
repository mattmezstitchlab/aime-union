/**
 * Sauvegarde complète et chiffrée.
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
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { loadEnv, hasDatabase, skipWithoutDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) skipWithoutDatabase('Sauvegarde chiffrée');

const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');
const db = (await getServiceSupabase()) || (await getPublicSupabase());

/** Ordre d’export : parents avant enfants (FK). */
export const TABLES = [
  'weddings',
  'identities',
  'organizations',
  'activities',
  'workspaces',
  'universe_configs',
  'members',
  'providers',
  'projects',
  'relations',
  'space_permissions',
  'space_invitations',
  'sections',
  'guest_tables',
  'guests',
  'schedule_items',
  'tasks',
  'budget_items',
  'faqs',
  'inspirations',
  'messages',
  'publications',
  'wedding_messages',
  'agenda_entries',
  'media',
];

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

export function encryptPayload(payload, secret) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(secret, salt, 32);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return {
    version: 1,
    algorithm: 'aes-256-gcm',
    kdf: 'scrypt',
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: data.toString('base64'),
  };
}

export function decryptPayload(envelope, secret) {
  const salt = Buffer.from(envelope.salt, 'base64');
  const iv = Buffer.from(envelope.iv, 'base64');
  const tag = Buffer.from(envelope.tag, 'base64');
  const key = crypto.scryptSync(secret, salt, 32);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const data = Buffer.concat([decipher.update(Buffer.from(envelope.data, 'base64')), decipher.final()]);
  return JSON.parse(data.toString('utf8'));
}

async function exportTable(table) {
  const rows = [];
  let from = 0;
  for (;;) {
    const { data, error } = await db.from(table).select('*').range(from, from + PAGE - 1);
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
  const { error } = await db.from(table).select('id').limit(1);
  if (error) {
    console.warn(`[backup] ${table} : table absente, ignorée`);
    continue;
  }
  tables[table] = await exportTable(table);
  counts[table] = tables[table].length;
}

const envelope = {
  ...encryptPayload({ tables, counts }, secret),
  created_at: new Date().toISOString(),
  manifest: { tables: counts, total: Object.values(counts).reduce((sum, n) => sum + n, 0) },
};

const outDir = path.join(root, 'backups');
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const out = path.join(outDir, `union-${stamp}.enc.json`);
fs.writeFileSync(out, JSON.stringify(envelope, null, 2));

console.log(`[backup] ${path.relative(root, out)}`);
console.log(
  `[backup] ${Object.entries(counts)
    .map(([table, count]) => `${table}: ${count}`)
    .join(' · ')}`,
);
console.log('[backup] Chiffrement AES-256-GCM (scrypt). Le fichier contient des données personnelles.');

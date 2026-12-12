import crypto from 'node:crypto';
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
  'provider_missions',
  'documents',
  'agenda_entries',
  'media',
];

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

export function validateBackup(payload){
 if(!payload||!payload.tables||!payload.counts)throw Error('Archive invalide.');
 for(const table of TABLES){const rows=payload.tables[table];if(!Array.isArray(rows)||!Number.isSafeInteger(payload.counts[table])||payload.counts[table]!==rows.length)throw Error('Table absente ou nombre de lignes incohérent : '+table);}
 if(Object.keys(payload.tables).some(t=>!TABLES.includes(t))||Object.keys(payload.counts).some(t=>!TABLES.includes(t)))throw Error('Table inconnue.');
 return true;
}

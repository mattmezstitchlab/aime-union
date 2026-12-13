import { createCipheriv, createDecipheriv, createHmac, randomBytes, scryptSync } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { restrict } from '../shared/site.js';

// Row identifiers are never credentials. The organizer secret stays with the
// couple; a guest gets a separate, narrowly scoped key in their URL fragment.
function seal(value, key, label, compress = false) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  cipher.setAAD(Buffer.from(label));
  const plain = Buffer.from(JSON.stringify(value));
  const data = cipher.update(compress ? deflateRawSync(plain) : plain);
  return Buffer.concat([nonce, data, cipher.final(), cipher.getAuthTag()]).toString('base64url');
}

function open(value, key, label, compressed = false) {
  const bytes = Buffer.from(value, 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
  decipher.setAAD(Buffer.from(label));
  decipher.setAuthTag(bytes.subarray(-16));
  const plain = Buffer.concat([decipher.update(bytes.subarray(12, -16)), decipher.final()]);
  return JSON.parse((compressed ? inflateRawSync(plain) : plain).toString('utf8'));
}

export function guestKey(space, id) {
  return createHmac('sha256', space.key).update(`invitation:${id}`).digest();
}

const privateColumns = ['details', 'settings', 'moments', 'planning'];
const contactColumns = ['name', 'email', 'phone'];
const responseColumns = ['status', 'diet', 'song'];

function pageKey(key,digest) {
  return digest ? createHmac('sha256',key).update(digest).digest() : key;
}

export function protectWedding(values, space) {
  const row = { ...values };
  for (const field of privateColumns) {
    if (field in row) row[field] = { box: seal(values[field], space.key, field, true) };
  }
  if (values.published) {
    const pages = {};
    const lock=values.published.lock;
    for (const [id, invite] of Object.entries(values.published.invites)) {
      const site = restrict(values.published.site, invite.access);
      pages[id] = seal({ name: invite.name, site }, pageKey(guestKey(space, id),lock?.digest), 'page', true);
    }
    row.published = { pages, salt:lock?.salt, box: seal(values.published, space.key, 'publication', true) };
  }
  return row;
}

export function unlockWedding(row, space) {
  const values = { ...row };
  for (const field of privateColumns) values[field] = open(row[field].box, space.key, field, true);
  values.published = row.published ? open(row.published.box, space.key, 'publication', true) : null;
  values.cadence_guests = row.cadence_guests.map(g => unlockGuest(g, space));
  return values;
}

export function protectAnswer(values, key) {
  const {extra,...row} = values;
  // Extended replies live in the existing encrypted response, alongside legacy strings.
  if(extra && row.status && row.status!=='pending')row.status={status:row.status,extra};
  for (const field of responseColumns) {
    if (field in row) row[field] = seal(row[field] ?? '', key, field);
  }
  return row;
}

export function protectGuest(values, space, id) {
  const key = guestKey(space, id);
  const row = protectAnswer(values, key);
  for (const field of contactColumns) row[field] = seal(values[field] ?? '', space.key, `${id}:${field}`);
  row.access = { box: seal(values.access, key, 'access') };
  return row;
}

function answers(row, key) {
  const response=Object.fromEntries(responseColumns.map(field => [field, open(row[field], key, field)]));
  if(typeof response.status==='object')Object.assign(response,response.status);
  return response;
}

export function unlockGuest(row, space) {
  const key = guestKey(space, row.id);
  const values = { ...row, ...answers(row, key), access: open(row.access.box, key, 'access') };
  for (const field of contactColumns) values[field] = open(row[field], space.key, `${row.id}:${field}`);
  return values;
}

export function openInvitation(row, key, password) {
  const published=row?.cadence_weddings?.published;
  const page = published?.pages?.[row.id];
  if (!page) return null;
  if(published.salt && !password)return {locked:true};
  try {
    const digest=published.salt?scryptSync(password,published.salt,32).toString('hex'):undefined;
    const invite = open(page, pageKey(key,digest), 'page', true);
    // New access must first be published; restrictions take effect immediately.
    const site = restrict(invite.site, open(row.access.box, key, 'access'));
    const guest = { name: invite.name, ...answers(row, key) };
    if (!site.music) guest.song = '';
    return { site, guest };
  } catch {
    return published.salt?{locked:true}:null;
  }
}

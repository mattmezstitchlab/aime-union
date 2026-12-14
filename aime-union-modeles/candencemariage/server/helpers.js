import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { snapshot } from '../shared/site.js';
import { guestKey } from './privacy.js';
import { withDesign } from './atelier.js';

export const uuid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
export function owner(req) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!uuid(token)) return null;
  return {
    id: createHash('sha256').update(token).digest('hex'),
    key: createHash('sha256').update('cadence:private:'+token).digest()
  };
}
export const clean = (value, max = 1200) => typeof value === 'string' ? value.trim().slice(0, max) : '';
export const invalid = (res, error = 'Vérifiez les informations saisies.') => res.status(400).json({ error });
export const failed = (res, error) => {
  console.error('API error:', error?.message);
  return res.status(500).json({ error: 'Impossible de joindre Cadence pour le moment. Réessayez dans un instant.' });
};
export async function readWedding(db, key) {
  const {data, error} = await db.from('cadence_weddings').select('*, cadence_guests(*)').eq('id', key).maybeSingle();
  if (error) throw error;
  return data;
}
export function plannerData(w, space, template) {
  const { details, moments, planning, revision, published_at, published, cadence_guests } = w;
  const {passwordLock, ...settings}=w.settings;
  const ids = published ? cadence_guests.filter(g => published.invites[g.id]).map(g => g.id) : [];
  // Never prepare messages to contact details supplied with the sample wedding.
  const examples=template?.cadence_guests||[];
  const guests=cadence_guests.map(({wedding_id,...g})=>({
    ...g, sampleEmail:examples.some(x=>x.email===g.email), samplePhone:examples.some(x=>x.phone===g.phone)
  })).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
  return {
    details, settings, moments, planning, revision, guests,
    example: revision===1 && isDeepStrictEqual(details,template?.details) && guests.length===examples.length && guests.every(g=>g.sampleEmail && g.samplePhone),
    publication: {
      at: published_at,
      protected: !!published?.lock,
      slug: published?.site.visual?.slug || '',
      dirty: !!published && !isDeepStrictEqual(published, snapshot(w)),
      ids,
      keys: Object.fromEntries(ids.map(id => [id, guestKey(space, id).toString('base64url')]))
    }
  };
}
export function updateFields(body, previous) {
  const fields = {};
  if (body.details) {
    const { first, second, date, venue, address, cover } = body.details;
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    if (cover && cover !== '/images/couverture.webp' && !/^https:\/\/[^\s"'<>\\]+$/i.test(cover)) return null;
    fields.details = { first:clean(first,45), second:clean(second,45), date:clean(date,10), venue:clean(venue,120), address:clean(address,300), cover:clean(cover,2048) };
  }
  if (body.moments) {
    if (!Array.isArray(body.moments) || body.moments.length > 200 || body.moments.some(m => !clean(m.id) || !clean(m.name) || !['ceremony','reception','other'].includes(m.kind) || (m.time && !/^\d\d:\d\d$/.test(m.time)))) return null;
    fields.moments = body.moments.map(m => ({ id:clean(m.id,60), name:clean(m.name,90), time:clean(m.time,5), kind:m.kind, visible:!!m.visible, atVenue:!!m.atVenue, venue:clean(m.venue,120), address:clean(m.address,300), description:clean(m.description), note:clean(m.note) }));
  }
  if (body.settings) {
    const s = body.settings;
    const sections = Object.fromEntries(['welcome','ceremony','reception','schedule','practical','music'].map(k => [k, !!s.sections?.[k]]));
    fields.settings = withDesign({ welcome:clean(s.welcome,2000), dress:clean(s.dress), transport:clean(s.transport), lodging:clean(s.lodging), sections },s,previous);
    if(!fields.settings)return null;
  }
  if (body.planning) {
    const p = body.planning;
    if (!Array.isArray(p.expenses) || !Array.isArray(p.tasks) || !Array.isArray(p.vendors) || !Number.isFinite(p.cap) || p.cap < 0 || JSON.stringify(p).length > 750000) return null;
    fields.planning = p;
  }
  return Object.keys(fields).length ? fields : null;
}

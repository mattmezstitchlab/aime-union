import { getScopedSupabase, resolveUser } from './_supabase.js';

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

// Pilot: private media only, even when a workspace is marked published.
// No service-role client, no anonymous fallback, no shared cache.
export function createMediaHandler(deps = { getScopedSupabase, resolveUser }) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Vary', 'Authorization');
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée.' });

    const rawId = String(req.query?.id || '');
    const id = Number(rawId);
    if (!/^[1-9][0-9]*$/.test(rawId) || !Number.isSafeInteger(id)) return res.status(400).json({ error: 'Identifiant invalide.' });
    const match = String(req.headers?.authorization || '').match(/^Bearer\s+(\S+)$/i);
    if (!match) return res.status(401).json({ error: 'Connexion requise.' });
    try {
      const db = await deps.getScopedSupabase(match[1]);
      const user = await deps.resolveUser(db, match[1]);
      if (!user || user.is_anonymous) return res.status(401).json({ error: 'Connexion requise.' });

      const { data, error } = await db.from('media')
        .select('id,user_id,mime_type,data')
        .eq('id', id)
        .eq('user_id', user.id)
        .limit(1);
      if (error) throw error;
      const media = data?.[0];
      if (!media || media.user_id !== user.id) return res.status(404).json({ error: 'Image introuvable.' });
      if (!IMAGE_TYPES.has(media.mime_type)) return res.status(415).json({ error: 'Format image non pris en charge.' });
      const buffer = Buffer.from(media.data, 'base64');
      if (!buffer.length || buffer.length > 6 * 1024 * 1024) return res.status(422).json({ error: 'Image invalide.' });
      res.setHeader('Content-Type', media.mime_type);
      res.setHeader('Content-Length', String(buffer.length));
      return res.status(200).send(buffer);
    } catch (err) {
      console.error('private media read failed:', err?.code || 'unknown');
      return res.status(500).json({ error: 'Lecture du média impossible.' });
    }
  };
}
export default createMediaHandler();

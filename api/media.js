import { getServiceSupabase, getPublicSupabase, resolveUser } from './_supabase.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

/**
 * Sert les images téléversées depuis la table media (repli utilisé quand le
 * stockage Supabase n'est pas accessible avec la clé publique).
 * Les médias d’un mariage en brouillon restent réservés aux mariés.
 */
export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée.' });

  try {
    const id = Number(req.query && req.query.id);
    if (!id) return res.status(400).json({ error: 'Identifiant manquant.' });

    const supabase = (await getServiceSupabase()) || (await getPublicSupabase());
    const { data, error } = await supabase.from('media').select('*').eq('id', id).limit(1);
    if (error) throw error;
    const media = data && data[0];
    if (!media) return res.status(404).json({ error: 'Image introuvable.' });

    if (media.wedding_id) {
      const { data: weddings } = await supabase
        .from('weddings')
        .select('user_id, published')
        .eq('id', media.wedding_id)
        .limit(1);
      const wedding = weddings && weddings[0];
      if (wedding && !wedding.published) {
        const raw = req.headers.authorization || '';
        const token = raw.replace('Bearer ', '').trim();
        const user = await resolveUser(supabase, token);
        if (!user || user.id !== wedding.user_id) {
          return res.status(404).json({ error: 'Image introuvable.' });
        }
      }
    }

    const buffer = Buffer.from(media.data, 'base64');
    res.setHeader('Content-Type', media.mime_type || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Content-Length', String(buffer.length));
    return res.status(200).send(buffer);
  } catch (err) {
    console.error('media error:', err);
    return res.status(500).json({ error: err.message || 'Erreur serveur' });
  }
}

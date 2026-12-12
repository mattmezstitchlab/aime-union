import { getScopedSupabase } from './_supabase.js';

const BUCKET = 'wedding-media';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export default async function handler(req, res) {
  cors(res);
  const rawAuth = req.headers.authorization || '';
  const bearer = rawAuth.replace('Bearer ', '').trim();
  const supabase = await getScopedSupabase(bearer);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });

  try {
    const raw = req.headers.authorization || '';
    const token = raw.replace('Bearer ', '').trim();
    if (!token) return res.status(401).json({ error: 'Session expirée, reconnectez-vous.' });
    const { data, error: authError } = await supabase.auth.getUser(token);
    if (authError || !data || !data.user) return res.status(401).json({ error: 'Session expirée, reconnectez-vous.' });

    const { fileName, fileBase64, contentType } = req.body || {};
    if (!fileName || !fileBase64) return res.status(400).json({ error: 'Fichier manquant.' });

    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length > 6 * 1024 * 1024) return res.status(400).json({ error: 'Fichier trop lourd (6 Mo maximum).' });

    const safeName = String(fileName).replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `mariage-${data.user.id.slice(0, 8)}/${Date.now()}-${safeName}`;

    const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
      contentType: contentType || 'image/jpeg',
      upsert: true,
    });

    if (!error) {
      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
      return res.status(200).json({ url: urlData.publicUrl });
    }

    // Repli : le stockage n'est pas accessible avec la clé publique, on conserve
    // l'image dans la base et on la sert via /api/media.
    console.warn('Stockage indisponible, repli sur la table media :', error.message);
    const { data: owned } = await supabase
      .from('weddings')
      .select('id')
      .eq('user_id', data.user.id)
      .limit(1);
    const weddingId = owned && owned[0] ? owned[0].id : null;
    const { data: media, error: mediaError } = await supabase
      .from('media')
      .insert({
        wedding_id: weddingId,
        user_id: data.user.id,
        file_name: safeName,
        mime_type: contentType || 'image/jpeg',
        data: fileBase64,
        created_at: new Date().toISOString(),
      })
      .select('id')
      .single();
    if (mediaError) throw mediaError;
    return res.status(200).json({ url: `/api/media?id=${media.id}` });
  } catch (err) {
    console.error('upload error:', err);
    return res.status(500).json({ error: err.message || 'Upload impossible' });
  }
}

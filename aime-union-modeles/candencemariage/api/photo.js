import supabase from './db-client.js';
import { randomUUID } from 'node:crypto';
import { owner, failed, invalid } from '../server/helpers.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method !== 'POST') return res.status(405).json({error:'Méthode non autorisée.'});
    const space = owner(req);
    if (!space) return res.status(401).json({error:'Accès organisateur requis.'});
    const {data: row, error: rowError} = await supabase.from('cadence_weddings').select('id').eq('id',space.id).maybeSingle();
    if (rowError) throw rowError;
    if (!row) return res.status(403).json({error:'Accès refusé.'});
    const image = Buffer.from(req.body?.fileBase64 || '', 'base64');
    if (image.length > 3000000 || image[0] !== 255 || image[1] !== 216 || image[2] !== 255) return invalid(res,'Cette photo est trop lourde ou illisible.');
    const storage = supabase.storage.from('cadence-couvertures');
    const {data,error} = await storage.upload(`${randomUUID()}.jpg`,image,{contentType:'image/jpeg',upsert:false});
    if (error) throw error;
    const {data:asset} = storage.getPublicUrl(data.path);
    return res.status(201).json({url:asset.publicUrl});
  } catch(err) {return failed(res,err);}
}

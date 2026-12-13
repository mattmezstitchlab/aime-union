import { getScopedSupabase, resolveUser } from './_supabase.js';
const MAX=6*1024*1024;
const TYPES=new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif']);

// All uploads remain private until a separate reviewed publication operation.
export function createUploadHandler(deps={getScopedSupabase,resolveUser}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='POST')return res.status(405).json({error:'Méthode non autorisée.'});
  const match=String(req.headers?.authorization||'').match(/^Bearer\s+(\S+)$/i);
  if(!match)return res.status(401).json({error:'Connexion requise.'});
  try{
   const db=await deps.getScopedSupabase(match[1]);
   const user=await deps.resolveUser(db,match[1]);
   if(!user?.id||user.is_anonymous)return res.status(401).json({error:'Connexion requise.'});
   const {fileName,fileBase64,contentType}=req.body||{};
   if(typeof fileName!=='string'||!fileName.trim()||typeof fileBase64!=='string'||!fileBase64.length)return res.status(400).json({error:'Fichier manquant.'});
   if(!TYPES.has(contentType))return res.status(415).json({error:'Format image non pris en charge.'});
   if(fileBase64.length>Math.ceil(MAX/3)*4)return res.status(400).json({error:'Fichier trop lourd (6 Mo maximum).'});
   if(!/^[A-Za-z0-9+/]+={0,2}$/.test(fileBase64)||fileBase64.length%4!==0)return res.status(400).json({error:'Image invalide.'});
   const buffer=Buffer.from(fileBase64,'base64');
   if(!buffer.length||buffer.length>MAX||buffer.toString('base64')!==fileBase64)return res.status(400).json({error:'Image invalide.'});
   const safeName=fileName.slice(0,200).replace(/[^a-zA-Z0-9._-]/g,'-');
   const {data:media,error}=await db.from('media').insert({wedding_id:null,user_id:user.id,file_name:safeName,mime_type:contentType,data:fileBase64,created_at:new Date().toISOString()}).select('id').single();
   if(error||!media?.id)throw error||new Error('missing media');
   return res.status(200).json({url:'/api/media?id='+media.id});
  }catch(err){
   console.error('private upload failed:',err?.code||'unknown');
   return res.status(500).json({error:'Importation impossible.'});
  }
 };
}
export default createUploadHandler();

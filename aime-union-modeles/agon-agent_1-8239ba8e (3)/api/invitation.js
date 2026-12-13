import supabase from './db-client.js';
import { openInvitation, protectAnswer } from '../server/privacy.js';
import { uuid, clean, failed, invalid } from '../server/helpers.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  try {
    const code = req.method === 'GET' ? req.query.code : req.body?.code;
    const unavailable = () => res.status(404).json({error:'Cette invitation n’est pas disponible. Vérifiez votre lien personnel auprès des mariés.'});
    const [token,encoded]=(req.headers.authorization?.replace(/^Bearer /, '') || '').split(':');
    if (!uuid(code) || !/^[a-zA-Z0-9_-]{43}$/.test(token)) return unavailable();
    const key = Buffer.from(token, 'base64url');
    const {data:g, error} = await supabase.from('cadence_guests').select('id,status,diet,song,access,cadence_weddings(published)').eq('id',code).maybeSingle();
    if (error) throw error;
    let password='';
    try {password=decodeURIComponent(encoded||'').slice(0,128);}catch{return unavailable();}
    const invite = openInvitation(g, key, password);
    if (!invite) return unavailable();
    if (req.method === 'GET') return res.status(200).json(invite);
    if(invite.locked)return res.status(401).json({error:'Ce faire-part est protégé. Rouvrez votre invitation.'});
    if (req.method === 'POST') {
      const body = req.body;
      const changes = { responded_at: new Date().toISOString() };
      const design=invite.site.visual;
      if(design?.hidden.includes('rsvp'))return invalid(res,'Les réponses sont désactivées.');
      if (body.mode === 'song' && invite.site.music && clean(body.song)) changes.song = clean(body.song,200);
      else if (body.mode === 'answer' && ['yes','no'].includes(body.status)) {
        changes.status = body.status;
        const yes=body.status==='yes';
        changes.diet = yes && (!design || design.questions.diet) ? clean(body.diet,500) : '';
        if(design){
          const q=design.questions;
          const count=(value,min)=>Math.min(20,Math.max(min,Number.parseInt(value,10)||min));
          changes.extra={};
          if(q.party && yes){ changes.extra.adults=count(body.adults,1); changes.extra.kids=count(body.kids,0); }
          if(q.brunch && yes)changes.extra.brunch=!!body.brunch;
          if(q.message)changes.extra.message=clean(body.message,500);
          if(invite.site.music && yes)changes.song=clean(body.song,200);
        }
      } else return invalid(res);
      const {data,error:updateError} = await supabase.from('cadence_guests').update(protectAnswer(changes,key)).eq('id',code).select('responded_at').single();
      if (updateError) throw updateError;
      return res.status(200).json(data);
    }
    return res.status(405).json({error:'Méthode non autorisée.'});
  } catch(err) {return failed(res,err);}
}

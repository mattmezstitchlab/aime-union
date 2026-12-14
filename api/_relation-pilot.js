import {randomBytes} from 'node:crypto';
import {HttpError,serviceClient} from './_permissions.js';
const commands=new Set(['relation-list','relation-issue','relation-accept','relation-update','relation-ack','relation-revoke']);
const positive=v=>Number.isSafeInteger(v)&&v>0;
const text=(v,max,required=false)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim()))throw new HttpError(400,'Champ de partage invalide.');return v.trim()};
export function relationCommand(body){
 const action=body.action,c={action};
 if(!commands.has(action))throw new HttpError(400,'Commande inconnue.');
 if(['actor','actor_id','user_id','p_actor','verified_email','p_verified_email','owner_id','recipient_id'].some(k=>Object.hasOwn(body,k)))throw new HttpError(400,'Identité imposée interdite.');
 if(action==='relation-issue'||action==='relation-update'){
  c.title=text(body.title,160,true);c.update=text(body.update,2000);
  c.due=body.due===null||body.due===''?null:text(body.due,10);
  if(c.due!==null&&(!/^\d{4}-\d{2}-\d{2}$/.test(c.due)||!Number.isFinite(Date.parse(c.due))||new Date(c.due).toISOString().slice(0,10)!==c.due))throw new HttpError(400,'Date invalide.');
 }
 if(action==='relation-issue'){
  if(!positive(body.workspace_id)||!positive(body.intake_id))throw new HttpError(400,'Demande invalide.');
  c.workspace_id=body.workspace_id;c.intake_id=body.intake_id;c.email=text(body.email,254,true).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))throw new HttpError(400,'Adresse e-mail invalide.');
  c.token=randomBytes(32).toString('hex');
 }
 if(action==='relation-accept'){c.token=text(body.token,64,true);if(!/^[a-f0-9]{64}$/.test(c.token))throw new HttpError(400,'Code invalide.');}
 if(['relation-update','relation-ack','relation-revoke'].includes(action)){if(!positive(body.id))throw new HttpError(400,'Relation invalide.');c.id=body.id;}
 if(['relation-update','relation-ack'].includes(action)){if(!positive(body.version))throw new HttpError(400,'Version invalide.');c.version=body.version;}
 if(action==='relation-revoke'&&body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
 return c;
}
export async function handleRelationPilot({req,user,body,res}){
 if(!commands.has(body.action))return false;
 res.setHeader('Cache-Control','private, no-store');
 if(!user?.id||user.is_anonymous===true)throw new HttpError(403,'Compte authentifié requis.');
 if((req.runtimeEnv?.UNION_RELATION_PILOT_ENABLED??process.env.UNION_RELATION_PILOT_ENABLED)!=='true')throw new HttpError(503,'Partage de projet non activé.');
 if(!user.email||!user.email_confirmed_at)throw new HttpError(403,'Une adresse e-mail vérifiée est requise.');
 const command=relationCommand(body);
 const db=await serviceClient();
 const {data,error}=await db.rpc('union_relation_pilot',{p_actor:user.id,p_verified_email:user.email,p_command:command});
 if(error){const code=error.code;if(code==='42501'||code==='P0002')throw new HttpError(403,'Relation ou invitation inaccessible.');if(code==='23505'||code==='40001')throw new HttpError(409,'Relation existante ou version modifiée. Actualisez.');if(['22023','22007','22P02'].includes(code))throw new HttpError(400,'Commande invalide.');throw new HttpError(503,'Service de partage indisponible.');}
 if(!data||typeof data!=='object')throw new HttpError(503,'Réponse de partage indisponible.');
 res.status(command.action==='relation-issue'?201:200).json(command.action==='relation-issue'?{id:data.id,token:command.token}:data);
 return true;
}

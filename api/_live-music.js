import {nextLiveHistory} from './_live-history.js';
import {HttpError} from './_permissions.js';
export function musicEntry(raw){
 if(!raw||typeof raw!=='object')throw new HttpError(400,'Morceau invalide.');
 const field=(k,max,required=false)=>{const v=raw[k]??'';if(typeof v!=='string'||v.length>max||(required&&!v.trim()))throw new HttpError(400,'Champ invalide : '+k);return v.trim()};
 if(raw.seconds!==null&&(!Number.isSafeInteger(raw.seconds)||raw.seconds<1||raw.seconds>86400))throw new HttpError(400,'Durée invalide.');
 if(!Number.isSafeInteger(raw.order)||raw.order<1||raw.order>10000)throw new HttpError(400,'Ordre invalide.');
 return {title:field('title',160,true),artist:field('artist',120),instructions:field('instructions',2000),seconds:raw.seconds,order:raw.order};
}
export async function handleLiveMusic({db,user,body,res}){
 if(body.action!=='live-music')return false;
 res.setHeader('Cache-Control','private, no-store');
 if(!user?.id||user.is_anonymous===true)throw new HttpError(403,'Compte requis.');
 const wid=body.workspace_id,aid=body.agenda_id,id=body.id??null,revision=body.expected_revision;
 if(!Number.isSafeInteger(wid)||wid<1||!Number.isSafeInteger(aid)||aid<1||(id!==null&&(!Number.isSafeInteger(id)||id<1))||!Number.isSafeInteger(revision)||revision<0)throw new HttpError(400,'Identifiant ou version invalide.');
 const owner=await db.from('workspaces').select('id').eq('id',wid).eq('owner_user_id',user.id).maybeSingle();
 if(owner.error)throw owner.error;if(!owner.data)throw new HttpError(404,'Espace non détenu.');
 const moment=await db.from('agenda_entries').select('id').eq('id',aid).eq('workspace_id',wid).eq('subject_user_id',user.id).eq('visibility','private').maybeSingle();
 if(moment.error)throw moment.error;if(!moment.data)throw new HttpError(404,'Moment privé introuvable.');
 const scoped=q=>q.eq('id',id).eq('workspace_id',wid).eq('kind','live-music').eq('visibility','private').eq('content->>agenda_id',String(aid)).eq('content->>revision',String(revision));
 if(body.operation==='delete'){
 if(id===null||body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
 const r=await scoped(db.from('publications').delete()).select('id');if(r.error)throw r.error;if(!r.data?.length)throw new HttpError(409,'Morceau modifiée ou introuvable.');res.status(200).json({ok:true});return true;
 }
 if(!['save','restore'].includes(body.operation)||(id===null&&(revision!==0||body.operation==='restore')))throw new HttpError(400,'Commande invalide.');
 let current=null;
 if(id!==null){const r=await scoped(db.from('publications').select('content')).maybeSingle();if(r.error)throw r.error;if(!r.data)throw new HttpError(409,'Version modifiée ou introuvable.');current=r.data.content;}
 if(body.operation==='restore'&&(!Number.isSafeInteger(body.restore_revision)||body.confirmed!==true))throw new HttpError(400,'Confirmation et version requises.');
 const history=nextLiveHistory(current,revision,musicEntry,body.entry,body.operation==='restore'?body.restore_revision:undefined);
 const entry=history.entry;
 const content={version:1,agenda_id:aid,...history};
 const payload={workspace_id:wid,project_id:null,kind:'live-music',title:entry.title,summary:'',content,visibility:'private',published_at:null};
 const r=id===null?await db.from('publications').insert(payload).select('id,content').single():await scoped(db.from('publications').update(payload)).select('id,content').maybeSingle();
 if(r.error)throw r.error;if(!r.data)throw new HttpError(409,'Morceau modifiée ou introuvable.');res.status(id===null?201:200).json(r.data);return true;
}

import {nextLiveHistory} from './_live-history.js';
import {HttpError} from './_permissions.js';
export function roomEntry(raw){
 if(!raw||typeof raw!=='object')throw new HttpError(400,'Zone invalide.');
 const name=typeof raw.name==='string'?raw.name.trim():'';
 if(!name||name.length>120||!['zone','round','rectangle','square','stage'].includes(raw.shape)||!Number.isInteger(raw.capacity)||raw.capacity<0||raw.capacity>10000||!Number.isInteger(raw.x)||raw.x<0||raw.x>100||!Number.isInteger(raw.y)||raw.y<0||raw.y>100)throw new HttpError(400,'Dimensions ou informations invalides.');
 const agendaIds=raw.agenda_ids;
 if(!Array.isArray(agendaIds)||agendaIds.length>100||agendaIds.some(id=>!Number.isSafeInteger(id)||id<1))throw new HttpError(400,'Moments invalides.');
 return {name,shape:raw.shape,capacity:raw.capacity,x:raw.x,y:raw.y,agenda_ids:[...new Set(agendaIds)]};
}
export async function handleLiveRoom({db,user,body,res}){
 if(body.action!=='live-room')return false;
 res.setHeader('Cache-Control','private, no-store');
 if(!user?.id||user.is_anonymous===true)throw new HttpError(403,'Compte requis.');
 const wid=body.workspace_id,id=body.id??null,revision=body.expected_revision;
 if(!Number.isSafeInteger(wid)||wid<1||(id!==null&&(!Number.isSafeInteger(id)||id<1))||!Number.isSafeInteger(revision)||revision<0)throw new HttpError(400,'Identifiant ou version invalide.');
 const owner=await db.from('workspaces').select('id').eq('id',wid).eq('owner_user_id',user.id).maybeSingle();
 if(owner.error)throw owner.error;if(!owner.data)throw new HttpError(404,'Espace non détenu.');
 const scoped=q=>q.eq('id',id).eq('workspace_id',wid).eq('kind','live-room').eq('visibility','private').eq('content->>revision',String(revision));
 if(body.operation==='delete'){
 if(id===null||body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
 const r=await scoped(db.from('publications').delete()).select('id');if(r.error)throw r.error;if(!r.data?.length)throw new HttpError(409,'Zone modifiée ou introuvable.');res.status(200).json({ok:true});return true;
 }
 if(!['save','restore'].includes(body.operation)||(id===null&&(revision!==0||body.operation==='restore')))throw new HttpError(400,'Commande invalide.');
 let current=null;
 if(id!==null){const r=await scoped(db.from('publications').select('content')).maybeSingle();if(r.error)throw r.error;if(!r.data)throw new HttpError(409,'Version modifiée ou introuvable.');current=r.data.content;}
 if(body.operation==='restore'&&(!Number.isSafeInteger(body.restore_revision)||body.confirmed!==true))throw new HttpError(400,'Confirmation et version requises.');
 const history=nextLiveHistory(current,revision,roomEntry,body.entry,body.operation==='restore'?body.restore_revision:undefined);
 const entry=history.entry;
 if(entry.agenda_ids.length){const a=await db.from('agenda_entries').select('id').eq('workspace_id',wid).eq('subject_user_id',user.id).eq('visibility','private').in('id',entry.agenda_ids);if(a.error)throw a.error;if(a.data?.length!==entry.agenda_ids.length)throw new HttpError(404,'Moment hors espace ou introuvable.');}
 const content={version:1,...history},payload={workspace_id:wid,project_id:null,kind:'live-room',title:entry.name,summary:'',content,visibility:'private',published_at:null};
 const r=id===null?await db.from('publications').insert(payload).select('id,content').single():await scoped(db.from('publications').update(payload)).select('id,content').maybeSingle();
 if(r.error)throw r.error;if(!r.data)throw new HttpError(409,'Zone modifiée ou introuvable.');res.status(id===null?201:200).json(r.data);return true;
}

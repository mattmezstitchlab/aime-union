import {HttpError} from './_permissions.js';
export function memoryEntry(raw){
 if(!raw||typeof raw!=='object'||!['story','skill','recipe','memory'].includes(raw.category)||typeof raw.title!=='string'||!raw.title.trim()||raw.title.trim().length>160||typeof raw.text!=='string'||!raw.text.trim()||raw.text.length>12000)throw new HttpError(400,'Souvenir invalide.');
 const date=raw.date||'';
 if(typeof date!=='string'||(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)))throw new HttpError(400,'Date invalide.');
 return {title:raw.title.trim(),category:raw.category,text:raw.text,date};
}
export async function handleMemoria({db,user,body,res}){
 if(body.action!=='memoria-entry')return false;
 res.setHeader('Cache-Control','private, no-store');
 if(!user?.id||user.is_anonymous===true)throw new HttpError(403,'Compte requis.');
 const wid=Number(body.workspace_id),id=body.id==null?null:Number(body.id);
 if(!Number.isSafeInteger(wid)||wid<1||(id!==null&&(!Number.isSafeInteger(id)||id<1)))throw new HttpError(400,'Identifiant invalide.');
 const owner=await db.from('workspaces').select('id').eq('id',wid).eq('owner_user_id',user.id).limit(1);
 if(owner.error)throw owner.error;if(!owner.data?.length)throw new HttpError(404,'Espace non détenu.');
 const scoped=q=>q.eq('id',id).eq('workspace_id',wid).eq('kind','memoria-entry').eq('visibility','private');
 const rev=body.expected_revision;
 if(!Number.isSafeInteger(rev)||rev<0)throw new HttpError(400,'Version invalide.');
 if(body.operation==='delete'){
 if(id===null||body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
 const r=await scoped(db.from('publications').delete()).eq('content->>revision',String(rev)).select('id');
 if(r.error)throw r.error;if(!r.data?.length)throw new HttpError(409,'Souvenir modifié ou introuvable.');
 res.status(200).json({ok:true});return true;
 }
 if(body.operation!=='save'||(id===null&&rev!==0))throw new HttpError(400,'Commande invalide.');
 const entry=memoryEntry(body.entry),content={version:1,revision:rev+1,entry};
 const payload={workspace_id:wid,project_id:null,kind:'memoria-entry',title:entry.title,summary:'',content,visibility:'private',published_at:null};
 const r=id===null?await db.from('publications').insert(payload).select('id,content').single():await scoped(db.from('publications').update(payload)).eq('content->>revision',String(rev)).select('id,content').maybeSingle();
 if(r.error)throw r.error;if(!r.data)throw new HttpError(409,'Souvenir modifié ou introuvable.');
 res.status(id===null?201:200).json(r.data);return true;
}

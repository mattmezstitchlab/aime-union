import {HttpError} from './_permissions.js';
import {INTAKE_KIND,nextIntake} from './_intake.js';
export async function handleIntake({db,user,body,res}){
 if(body.action!=='project-intake')return false;
 res.setHeader('Cache-Control','private, no-store');
 if(!user?.id||user.is_anonymous===true)throw new HttpError(403,'Compte authentifié requis.');
 const wid=body.workspace_id,id=body.id??null,revision=body.expected_revision;
 if(!Number.isSafeInteger(wid)||wid<1||(id!==null&&(!Number.isSafeInteger(id)||id<1))||!Number.isSafeInteger(revision)||revision<0)throw new HttpError(400,'Identifiant ou version invalide.');
 const owner=await db.from('workspaces').select('id').eq('id',wid).eq('owner_user_id',user.id).limit(1);
 if(owner.error)throw owner.error;if(!owner.data?.length)throw new HttpError(404,'Espace non détenu.');
 const scoped=q=>q.eq('id',id).eq('workspace_id',wid).eq('kind',INTAKE_KIND).eq('visibility','private');
 if(body.operation==='delete'){
  if(id===null||body.confirmed!==true||revision<1)throw new HttpError(400,'Confirmation requise.');
  const result=await scoped(db.from('publications').delete()).eq('content->>revision',String(revision)).select('id');
  if(result.error)throw result.error;if(!result.data?.length)throw new HttpError(409,'Demande modifiée ou introuvable.');
  res.status(200).json({ok:true});return true;
 }
 if(body.operation!=='save')throw new HttpError(400,'Commande invalide.');
 let current=null;
 if(id!==null){const result=await scoped(db.from('publications').select('content')).maybeSingle();if(result.error)throw result.error;if(!result.data)throw new HttpError(404,'Demande introuvable.');current=result.data.content;}
 let content;try{content=nextIntake(current,body.intake,revision)}catch(e){throw new HttpError(e.conflict?409:400,e.message)}
 const payload={workspace_id:wid,project_id:null,kind:INTAKE_KIND,title:content.intake.title,summary:'',content,visibility:'private',published_at:null};
 const result=id===null?await db.from('publications').insert(payload).select('id,content').single():await scoped(db.from('publications').update(payload)).eq('content',JSON.stringify(current)).select('id,content').maybeSingle();
 if(result.error)throw result.error;if(!result.data)throw new HttpError(409,'Demande modifiée. Actualisez.');
 res.status(id===null?201:200).json(result.data);return true;
}

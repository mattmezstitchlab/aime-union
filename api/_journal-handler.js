import {HttpError} from './_permissions.js';
import {JOURNAL_KIND,nextJournal,restoreJournal} from './_journal.js';
import {generateJournal,journalAiStatus} from './_journal-ai.js';
export async function handleJournal({db,user,body,res,env=process.env}){
 if(body.action!=='journal-draft')return false;
 res.setHeader('Cache-Control','private, no-store');
 if(user.is_anonymous===true)throw new HttpError(403,'Compte authentifié requis.');
 const wid=Number(body.workspace_id),id=body.id==null?null:Number(body.id);
 if(!Number.isSafeInteger(wid)||wid<1||(id!==null&&(!Number.isSafeInteger(id)||id<1)))throw new HttpError(400,'Identifiant invalide.');
 const owner=await db.from('workspaces').select('id').eq('id',wid).eq('owner_user_id',user.id).limit(1);
 if(owner.error)throw owner.error;if(!owner.data?.length)throw new HttpError(404,'Espace non détenu.');
 const scoped=q=>q.eq('id',id).eq('workspace_id',wid).eq('kind',JOURNAL_KIND).eq('visibility','private');
 if(body.operation==='capabilities'){const status=journalAiStatus(user,env);res.status(200).json({ai:status==='ready',status,accountId:user.id,imageGeneration:false,publish:false});return true;}
 if(body.operation==='generate'){const result=await generateJournal({user,raw:body.article||{},env});res.status(200).json(result);return true;}
 if(body.operation==='delete'){
  if(id===null||body.confirmed!==true||!Number.isSafeInteger(body.expected_revision))throw new HttpError(400,'Confirmation requise.');
  const result=await scoped(db.from('publications').delete()).eq('content->>revision',String(body.expected_revision)).select('id');
  if(result.error)throw result.error;if(!result.data?.length)throw new HttpError(409,'Brouillon modifié ou introuvable.');
  res.status(200).json({ok:true});return true;
 }
 if(!['save','restore'].includes(body.operation)||!Number.isSafeInteger(body.expected_revision)||body.expected_revision<0||(body.operation==='restore'&&id===null))throw new HttpError(400,'Commande invalide.');
 let current=null;
 if(id!==null){const result=await scoped(db.from('publications').select('content')).maybeSingle();if(result.error)throw result.error;if(!result.data)throw new HttpError(404,'Brouillon introuvable.');current=result.data.content;}
 let content;try{content=body.operation==='restore'?restoreJournal(current,body.restore_revision,body.expected_revision):nextJournal(current,body.article,body.expected_revision)}catch(e){throw new HttpError(e.conflict?409:400,e.message)}
 const payload={workspace_id:wid,project_id:null,kind:JOURNAL_KIND,title:content.article.title,summary:'',content,visibility:'private',published_at:null};
 const result=id===null?await db.from('publications').insert(payload).select('id,content').single():await scoped(db.from('publications').update(payload)).eq('content',JSON.stringify(current)).select('id,content').maybeSingle();
 if(result.error)throw result.error;if(!result.data)throw new HttpError(409,'Brouillon modifié. Rechargez-le.');
 res.status(id===null?201:200).json(result.data);return true;
}

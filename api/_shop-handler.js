import {HttpError} from './_permissions.js';
import {RESOURCE_KIND,validateResource} from './_shop.js';
export async function handleShop({db,user,body,res}){
 if(body.action!=='shop-resource')return false;
 res.setHeader('Cache-Control','private, no-store');
 if(user.is_anonymous===true)throw new HttpError(403,'Compte authentifié requis.');
 const wid=Number(body.workspace_id),id=body.id==null?null:Number(body.id);
 if(!Number.isSafeInteger(wid)||wid<1||(id!==null&&(!Number.isSafeInteger(id)||id<1)))throw new HttpError(400,'Identifiant invalide.');
 const owner=await db.from('workspaces').select('id').eq('id',wid).eq('owner_user_id',user.id).limit(1);
 if(owner.error)throw owner.error;if(!owner.data?.length)throw new HttpError(404,'Espace non détenu.');
 const scoped=q=>q.eq('id',id).eq('workspace_id',wid).eq('kind',RESOURCE_KIND).eq('visibility','private');
 if(body.operation==='delete'){
  if(id===null||body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
  const result=await scoped(db.from('publications').delete()).select('id');
  if(result.error)throw result.error;if(!result.data?.length)throw new HttpError(404,'Ressource introuvable.');
  res.status(200).json({ok:true});return true;
 }
 if(body.operation!=='save')throw new HttpError(400,'Opération invalide.');
 let resource;try{resource=validateResource(body.resource)}catch(e){throw new HttpError(400,e.message)}
 const payload={workspace_id:wid,project_id:null,kind:RESOURCE_KIND,title:resource.title,summary:'',content:{version:1,resource},visibility:'private',published_at:null};
 const result=id===null?await db.from('publications').insert(payload).select('id').single():await scoped(db.from('publications').update(payload)).select('id').maybeSingle();
 if(result.error)throw result.error;if(!result.data)throw new HttpError(404,'Ressource introuvable.');
 res.status(id===null?201:200).json(result.data);return true;
}

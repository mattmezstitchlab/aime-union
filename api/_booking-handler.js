import {HttpError} from './_permissions.js';
import {BOOKING_KIND,validateOffer,possibleSlots,timeWindow} from './_booking.js';
function checked(fn){try{return fn()}catch(e){throw new HttpError(400,e.message)}}
export async function handleBooking({db,user,body,res}){
 const action=body.action;
 if(!['booking-offer','booking-slots','booking-plan'].includes(action))return false;
 res.setHeader('Cache-Control','private, no-store');
 if(user.is_anonymous===true)throw new HttpError(403,'Compte authentifié requis.');
 const workspaceId=Number(body.workspace_id);
 if(!Number.isSafeInteger(workspaceId)||workspaceId<1)throw new HttpError(400,'Espace invalide.');
 const {data:owned,error:ownerError}=await db.from('workspaces').select('id').eq('id',workspaceId).eq('owner_user_id',user.id).limit(1);
 if(ownerError)throw ownerError;
 if(!owned?.length)throw new HttpError(404,'Espace non détenu.');
 const id=body.id==null?null:Number(body.id);
 if(id!==null&&(!Number.isSafeInteger(id)||id<1))throw new HttpError(400,'Prestation invalide.');
 const readOffer=async()=>{
  if(id===null)throw new HttpError(400,'Choisissez une prestation.');
  const {data,error}=await db.from('publications').select('id,title,content').eq('id',id).eq('workspace_id',workspaceId).eq('kind',BOOKING_KIND).eq('visibility','private').limit(1);
  if(error)throw error;
  if(!data?.length)throw new HttpError(404,'Prestation privée introuvable.');
  return data[0];
 };
 if(action==='booking-offer'){
  if(body.operation==='delete'){
   if(body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
   await readOffer();
   const {data,error}=await db.from('publications').delete().eq('id',id).eq('workspace_id',workspaceId).eq('kind',BOOKING_KIND).eq('visibility','private').select('id');
   if(error)throw error;
   if(!data?.length)throw new HttpError(404,'Prestation introuvable.');
   res.status(200).json({ok:true});return true;
  }
  if(body.operation!=='save')throw new HttpError(400,'Opération invalide.');
  const offer=checked(()=>validateOffer(body.offer));
  const payload={workspace_id:workspaceId,project_id:null,kind:BOOKING_KIND,title:offer.title,summary:'',content:{version:1,offer},visibility:'private',published_at:null};
  if(id!==null)await readOffer();
  const result=id===null?await db.from('publications').insert(payload).select('id').single():await db.from('publications').update(payload).eq('id',id).eq('workspace_id',workspaceId).eq('kind',BOOKING_KIND).eq('visibility','private').select('id').single();
  if(result.error)throw result.error;
  res.status(id===null?201:200).json(result.data);return true;
 }
 const stored=await readOffer();
 const offer=checked(()=>validateOffer(stored.content?.offer));
 const now=Date.now();
 const [windowStart,windowEnd]=checked(()=>timeWindow(body.windowStart,body.windowEnd,now));
 const startIso=new Date(windowStart).toISOString(),endIso=new Date(windowEnd).toISOString();
 // Read only the current owner's unified agenda, across all owned spaces.
 // Bound the query and fail closed if the result may have been truncated.
 const {data:entries,error}=await db.from('agenda_entries').select('starts_at,ends_at').eq('subject_user_id',user.id).not('starts_at','is',null).lt('starts_at',endIso).order('starts_at',{ascending:false}).limit(500);
 if(error)throw error;
 if(!Array.isArray(entries)||entries.length>=500)throw new HttpError(409,'Agenda trop volumineux pour ce pilote. Aucun créneau proposé.');
 const slots=checked(()=>possibleSlots(entries,startIso,endIso,offer.duration,now));
 if(action==='booking-slots'){res.status(200).json({slots});return true;}
 if(body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
 const slot=slots.find(s=>s.start===body.start);
 if(!slot)throw new HttpError(409,'Ce créneau n’est plus disponible dans l’agenda. Actualisez.');
 // This is a private manual appointment, not an atomic customer reservation.
 // No contact, invoice, payment, notification or public slot is created.
 const result=await db.from('agenda_entries').insert({subject_user_id:user.id,workspace_id:workspaceId,project_id:null,title:offer.title,starts_at:slot.start,ends_at:slot.end,location:offer.location||null,source:'manual',visibility:'private'}).select('id').single();
 if(result.error)throw result.error;
 res.status(201).json({id:result.data.id});return true;
}

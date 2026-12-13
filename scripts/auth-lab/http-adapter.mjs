// Test-only HTTP adapter. No route registration in deployed application.
import {randomBytes} from 'node:crypto';
const positive=v=>Number.isSafeInteger(v)&&v>0;
const date=v=>v===null||(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v);
const shared=b=>text(b.title,160)&&typeof b.update==='string'&&b.update.length<=2000&&date(b.due);
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export function makeCollectiveHandler({verify,commands}){
 return async function handle(req,res){
  res.setHeader('Cache-Control','private, no-store');
  const reply=(status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))};
  if(req.method!=='POST')return reply(405,{error:'Method not allowed'});
  const match=/^Bearer ([^\s]+)$/.exec(req.headers.authorization||'');
  if(!match)return reply(401,{error:'Authentication required'});
  let user;
  try{user=await verify(match[1])}catch{return reply(401,{error:'Authentication required'})}
  if(!user?.id||!user.email||!user.email_confirmed_at||user.is_anonymous)return reply(403,{error:'Verified account required'});
  let b;
  try{let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>8192)return reply(413,{error:'Payload too large'})}b=JSON.parse(raw);if(!b||typeof b!=='object'||Array.isArray(b))throw Error()}catch{return reply(400,{error:'Invalid JSON'})}
  if(['actor','actor_id','user_id','verified_email','coordinator'].some(k=>Object.hasOwn(b,k)))return reply(400,{error:'Actor is derived from session'});
  try{
   switch(b.action){
    case 'relation-list': return reply(200,{items:await commands.relationList(user)});
    case 'relation-issue': {
     if(!positive(b.workspace_id)||!positive(b.intake_id)||!text(b.email,254)||!/^\S+@\S+\.\S+$/.test(b.email)||!shared(b))return reply(400,{error:'Invalid relation'});
     const token=randomBytes(32).toString('hex');
     return reply(201,{id:await commands.relationIssue(user,b,token),token});
    }
    case 'relation-accept':
     if(typeof b.token!=='string'||!/^[a-f0-9]{64}$/.test(b.token))return reply(400,{error:'Invalid token'});
     return reply(200,{id:await commands.relationAccept(user,b.token)});
    case 'relation-update':
     if(!positive(b.id)||!positive(b.version)||!shared(b))return reply(400,{error:'Invalid update'});
     return reply(200,{version:await commands.relationUpdate(user,b)});
    case 'relation-ack':
     if(!positive(b.id)||!positive(b.version))return reply(400,{error:'Invalid acknowledgment'});
     await commands.relationAck(user,b);return reply(200,{ok:true});
    case 'relation-revoke':
     if(!positive(b.id)||b.confirmed!==true)return reply(400,{error:'Confirmation required'});
     await commands.relationRevoke(user,b.id);return reply(200,{ok:true});
    case 'invite': {
     if(!positive(b.workspace_id)||!text(b.email,254)||!/^\S+@\S+\.\S+$/.test(b.email))return reply(400,{error:'Invalid invitation'});
     const token=randomBytes(32).toString('hex');
     const id=await commands.invite(user,b.workspace_id,b.email.trim().toLowerCase(),token);
     return reply(201,{id,token});
    }
    case 'accept-invite':
     if(typeof b.token!=='string'||!/^[a-f0-9]{64}$/.test(b.token))return reply(400,{error:'Invalid token'});
     return reply(200,{id:await commands.acceptInvite(user,b.token)});
    case 'request':
     if(!positive(b.workspace_id)||!text(b.key,128)||!text(b.title,160)||!Array.isArray(b.providers)||b.providers.length!==2||!b.providers.every(positive)||b.providers[0]===b.providers[1]||!text(b.start,40)||!text(b.end,40)||!Number.isFinite(Date.parse(b.start))||!Number.isFinite(Date.parse(b.end)))return reply(400,{error:'Invalid request'});
     return reply(201,{id:await commands.request(user,b)});
    case 'accept':
     if(!positive(b.id)||!positive(b.offer_id))return reply(400,{error:'Invalid acceptance'});
     return reply(200,{status:await commands.accept(user,b.id,b.offer_id)});
    case 'cancel':
     if(!positive(b.id)||!positive(b.version))return reply(400,{error:'Invalid cancellation'});
     return reply(200,{status:await commands.cancel(user,b.id,b.version)});
    case 'commitments':
     return reply(200,{items:await commands.commitments(user)});
    case 'agenda':
     return reply(200,{entries:await commands.agenda(user)});
    default:return reply(400,{error:'Unknown action'});
   }
  }catch(e){const code=e?.code;return reply(code==='42501'?403:code==='23P01'||code==='23505'||code==='40001'||code==='55000'?409:code==='22023'?400:500,{error:code==='42501'?'Forbidden':code==='23P01'?'Capacity conflict':code==='23505'||code==='40001'||code==='55000'?'State conflict':code==='22023'?'Invalid request':'Operation failed'})}
 }
}

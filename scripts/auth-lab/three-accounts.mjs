// Local Supabase only. Three actual Auth users, verified by Auth server per command.
// Private SQL harness is NOT the deployed HTTP API. Never run against hosted DB.
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createClient} from '@supabase/supabase-js';
import {createServer} from 'node:http';
import {makeCollectiveHandler} from './http-adapter.mjs';
import {relationClient} from '../../src/lib/relationClient.ts';
import {collectiveClient} from '../../src/lib/collectiveClient.ts';
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY,UNION_DB_CONTAINER}=process.env;
if(!API_URL||!ANON_KEY||!SERVICE_ROLE_KEY||!UNION_DB_CONTAINER||!['127.0.0.1','localhost'].includes(new URL(API_URL).hostname)||UNION_DB_CONTAINER!=='supabase_db_union-auth-local')throw Error('Local-only guard');
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const admin=createClient(API_URL,SERVICE_ROLE_KEY,options);
const q=v=>"'"+String(v).replaceAll("'","''")+"'";
function sql(query,actor){
 const input=actor?'BEGIN; SET LOCAL request.jwt.claim.sub = '+q(actor)+'; '+query+'; COMMIT;':query+';';
 return execFileSync('docker',['exec','-i',UNION_DB_CONTAINER,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{input,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim();
}
function value(result){const rows=result.split('\n').filter(Boolean);assert.equal(rows.length,1);return rows[0]}
async function account(label){
 const email=label+'-'+randomUUID()+'@example.com', password=randomBytes(24).toString('hex');
 const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true});
 if(error)throw Error('Local Auth admin create failed: '+error.message);
 const client=createClient(API_URL,ANON_KEY,options);
 const login=await client.auth.signInWithPassword({email,password});
 if(login.error||!login.data.session)throw Error('Local Auth sign-in failed');
 assert.equal(login.data.user.id,data.user.id);
 return {email,client,token:login.data.session.access_token};
}
async function verified(token){
 const {data,error}=await admin.auth.getUser(token);
 const u=data?.user;
 if(error||!u||!u.email_confirmed_at||!u.email||u.is_anonymous)throw Error('Verified account required');
 return u;
}
async function as(token,build){const user=await verified(token);return value(sql(build(user),user.id))}
function denied(fn){try{fn()}catch(e){if(/ERROR:/.test(String(e.stderr)))return;throw e}throw Error('Expected SQL denial')}
const owner=await account('organizer'),a=await account('musician'),b=await account('photographer');
const users=await Promise.all([owner,a,b].map(x=>verified(x.token)));
assert.equal(new Set(users.map(x=>x.id)).size,3);
await assert.rejects(()=>verified('not-a-valid-token'),/Verified account required/);
const identities=users.map((u,i)=>Number(value(sql('INSERT INTO public.identities(user_id,email,display_name) VALUES('+[q(u.id),q(u.email),q(['Organizer','Musician','Photographer'][i])].join(',')+') RETURNING id'))));
const workspaces=users.map((u,i)=>Number(value(sql('INSERT INTO public.workspaces(owner_user_id,identity_id,slug,title) VALUES('+[q(u.id),identities[i],q('auth-lab-'+i),q('Test '+i)].join(',')+') RETURNING id'))));
const offers=workspaces.slice(1).map(w=>Number(value(sql("INSERT INTO public.publications(workspace_id,kind,title,visibility,content) VALUES("+w+",'booking-offer','Test offer','private',"+q(JSON.stringify({version:1,offer:{title:'Test offer',duration:60,pricing:'free',priceCents:0}}))+"::jsonb) RETURNING id"))));
assert.ok(offers.every(Number.isSafeInteger));
// Actual loopback HTTP boundary with verified JWTs, no actor accepted from payload.
function run(user,query){
 try{return value(sql(query,user.id))}
 catch(e){const message=String(e.stderr||'');const code=/Forbidden|Not a participant|Verified identity required|permission expired|no longer eligible/.test(message)?'42501':/conflict|exclusion constraint/i.test(message)?'23P01':/Invalid|Eligible free offer/.test(message)?'22023':'unknown';throw Object.assign(Error('Database operation failed'),{code})}
}
const due=v=>v===null?'NULL':q(v)+'::date';
const commands={
 relationList:u=>JSON.parse(run(u,'SELECT union_relation_lab.my_shared('+q(u.id)+')')),
 relationIssue:(u,b,token)=>Number(run(u,'SELECT union_relation_lab.issue('+[q(u.id),b.workspace_id,b.intake_id,q(b.email),q(token),"now()+interval '1 day'",q(b.title),q(b.update),due(b.due)].join(',')+')')),
 relationAccept:(u,token)=>Number(run(u,'SELECT union_relation_lab.accept('+[q(u.id),q(u.email),q(token)].join(',')+')')),
 relationUpdate:(u,b)=>Number(run(u,'SELECT union_relation_lab.update_shared('+[q(u.id),b.id,b.version,q(b.title),q(b.update),due(b.due)].join(',')+')')),
 relationAck:(u,b)=>run(u,'SELECT union_relation_lab.acknowledge('+[q(u.id),b.id,b.version].join(',')+') IS NULL'),
 relationRevoke:(u,id)=>run(u,'SELECT union_relation_lab.revoke('+[q(u.id),id].join(',')+') IS NULL'),
 invite:(u,w,email,token)=>Number(run(u,"SELECT union_collab_candidate.issue_invitation("+[q(u.id),w,q(email),q(token),"now()+interval '1 day'"].join(',')+")")),
 acceptInvite:(u,token)=>Number(run(u,"SELECT union_collab_candidate.accept_invitation("+[q(u.id),q(u.email),q(token)].join(',')+")")),
 request:(u,b)=>Number(run(u,"SELECT union_engine_lab.request_account("+[b.workspace_id,q(b.key),q(b.title),q(b.start)+'::timestamptz',q(b.end)+'::timestamptz','ARRAY['+b.providers.join(',')+']'].join(',')+")")),
 accept:(u,id,offer)=>run(u,"SELECT union_engine_lab.accept_account("+id+","+offer+")"),
 cancel:(u,id,version)=>run(u,"SELECT union_engine_lab.cancel_account("+id+","+version+")"),
 commitments:u=>JSON.parse(run(u,"SELECT union_engine_lab.my_commitments()")),
 agenda:u=>JSON.parse(run(u,"SELECT coalesce(json_agg(row_to_json(a)),'[]'::json) FROM union_engine_lab.my_account_agenda() a"))
};
const server=createServer(makeCollectiveHandler({verify:verified,commands}));
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
async function call(account,body,status){
 const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...(account?{Authorization:'Bearer '+account.token}:{})},body:JSON.stringify(body)});
 assert.equal(response.status,status);assert.equal(response.headers.get('cache-control'),'private, no-store');
 return response.json();
}
const clientFor=account=>collectiveClient(async body=>{
 const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+account.token},body:JSON.stringify(body)});
 const result=await response.json();if(!response.ok)throw Error('HTTP '+response.status);return result;
});
try{
 await call(null,{action:'agenda'},401);
 await call({token:'invalid'},{action:'agenda'},401);
 await call(a,{action:'agenda',actor:users[0].id},400);
 await call(a,{action:'invite',workspace_id:workspaces[0],email:b.email},403);
 for(const recipient of [a,b]){
  const issued=await call(owner,{action:'invite',workspace_id:workspaces[0],email:recipient.email},201);
  assert.match(issued.token,/^[a-f0-9]{64}$/);
  if(recipient===a)await call(b,{action:'accept-invite',token:issued.token},403);
  const accepted=await call(recipient,{action:'accept-invite',token:issued.token},200);
  assert.deepEqual(await call(recipient,{action:'accept-invite',token:issued.token},200),accepted);
 }
 const start=new Date(Date.now()+2*86400000).toISOString(),end=new Date(Date.parse(start)+3600000).toISOString();
 const payload={action:'request',workspace_id:workspaces[0],key:randomUUID(),title:'Collective test',start,end,providers:identities.slice(1)};
 const {id:cid}=await call(owner,payload,201);
 const other=await account('outsider');const otherUser=await verified(other.token);
 sql('INSERT INTO public.identities(user_id,email,display_name) VALUES('+[q(otherUser.id),q(otherUser.email),q('Outsider')].join(',')+')');
 assert.deepEqual(await clientFor(other).commitments(),[]);
 const initial=(await clientFor(a).commitments())[0];
 assert.equal(initial.id,cid);assert.equal(initial.role,'provider');assert.equal(initial.accepted_count,0);assert.equal(initial.can_accept,true);
 assert.equal((await clientFor(owner).commitments())[0].role,'coordinator');
 assert.ok(!Object.hasOwn(initial,'coordinator')&&!Object.hasOwn(initial,'email'));
 assert.equal((await call(owner,payload,201)).id,cid);
 await call(owner,{action:'accept',id:cid,offer_id:offers[0]},403);
 await call(a,{action:'accept',id:cid,offer_id:offers[1]},400);
 assert.equal((await call(a,{action:'accept',id:cid,offer_id:offers[0]},200)).status,'requested');
 assert.deepEqual(await clientFor(a).agenda(),[]);
 assert.equal(await clientFor(b).accept(cid,offers[1]),'confirmed');
 for(const account of [a,b]){
  const {entries}=await call(account,{action:'agenda'},200);
  assert.equal(entries.length,1);assert.equal(Number(entries[0].source_id),cid);assert.equal(entries[0].source,'collective');
 }
 assert.deepEqual((await call(owner,{action:'agenda'},200)).entries,[]);
 for(const account of [owner,a,b]){
  assert.ok((await account.client.schema('union_engine_lab').from('commitment').select('id')).error);
  assert.ok((await account.client.from('space_permissions').select('id').limit(1)).error);
 }
 const current=(await clientFor(owner).commitments())[0];
 assert.equal(current.status,'confirmed');assert.equal(current.accepted_count,2);assert.equal(current.can_accept,false);
 const version=current.version;
 assert.equal(await clientFor(owner).cancel(cid,version),'cancelled');
 for(const account of [a,b]){assert.deepEqual((await call(account,{action:'agenda'},200)).entries,[]);assert.equal((await clientFor(account).commitments())[0].status,'cancelled');}
 const intake=Number(value(sql("INSERT INTO public.publications(workspace_id,kind,title,visibility,content) VALUES("+workspaces[0]+",'project-intake','PRIVATE SOURCE','private','{}') RETURNING id")));
 const rel=account=>relationClient(async body=>{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+account.token},body:JSON.stringify(body)});if(!response.ok)throw Error('HTTP '+response.status);return response.json()});
 const shareInput={workspace_id:workspaces[0],intake_id:intake,email:other.email,title:'Shared project',update:'Send proposal',due:'2027-06-01'};
 await call(a,{action:'relation-issue',...shareInput},403);
 await call(owner,{action:'relation-issue',...shareInput,actor:users[0].id},400);
 const issued=await rel(owner).issue(shareInput);
 assert.deepEqual(await rel(other).list(),[]);
 await call(a,{action:'relation-accept',token:issued.token},403);
 assert.equal(await rel(other).accept(issued.token),issued.id);
 assert.equal(await rel(other).accept(issued.token),issued.id);
 const shared=(await rel(other).list())[0];
 assert.equal(shared.role,'recipient');assert.equal(shared.title,'Shared project');assert.ok(!JSON.stringify(shared).includes('PRIVATE SOURCE'));
 assert.deepEqual(await rel(a).list(),[]);
 await call(other,{action:'relation-update',id:issued.id,version:1,title:'Forbidden',update:'',due:null},403);
 await rel(other).ack(issued.id,1);
 assert.equal((await rel(owner).list())[0].acknowledged,true);
 assert.equal(await rel(owner).update({id:issued.id,version:1,title:'Shared project',update:'Updated proposal',due:'2027-06-02'}),2);
 assert.equal((await rel(other).list())[0].due,'2027-06-02');
 assert.equal((await rel(other).list())[0].acknowledged,false);
 await call(other,{action:'relation-ack',id:issued.id,version:1},409);
 await rel(owner).revoke(issued.id);
 assert.deepEqual(await rel(other).list(),[]);
 assert.ok((await other.client.schema('union_relation_lab').from('share').select('id')).error);
 assert.equal((await other.client.from('publications').select('id').eq('id',intake)).data?.length,0);
 console.log('PASS: targeted relation, real Auth email consent, limited projection, revision, revoke');
 console.log('PASS: loopback HTTP, real Auth JWT, actor spoof denial, private invitation, atomic booking, personal agenda, cancellation');
}finally{await new Promise(resolve=>server.close(resolve))}

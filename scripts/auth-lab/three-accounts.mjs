// Local Supabase only. Three actual Auth users, verified by Auth server per command.
// Private SQL harness is NOT the deployed HTTP API. Never run against hosted DB.
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createClient} from '@supabase/supabase-js';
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
const tokens=[randomBytes(32).toString('hex'),randomBytes(32).toString('hex')];
for(let i=0;i<2;i++){
 const recipient=[a,b][i],token=tokens[i];
 await as(owner.token,u=>"SELECT union_collab_candidate.issue_invitation("+[q(u.id),workspaces[0],q(recipient.email),q(token),"now()+interval '1 day'"].join(',')+")");
 if(i===0)await assert.rejects(()=>as(b.token,u=>"SELECT union_collab_candidate.accept_invitation("+[q(u.id),q(u.email),q(token)].join(',')+")"),e=>/Forbidden/.test(String(e.stderr)));
 await as(recipient.token,u=>"SELECT union_collab_candidate.accept_invitation("+[q(u.id),q(u.email),q(token)].join(',')+")");
}
const start=new Date(Date.now()+2*86400000).toISOString(),end=new Date(Date.parse(start)+3600000).toISOString();
const cid=Number(await as(owner.token,()=> "SELECT union_engine_lab.request_account("+[workspaces[0],q(randomUUID()),q('Collective test'),q(start)+'::timestamptz',q(end)+'::timestamptz','ARRAY['+identities.slice(1).join(',')+']'].join(',')+")"));
assert.equal(await as(a.token,()=> "SELECT union_engine_lab.accept_account("+cid+","+offers[0]+")"),'requested');
assert.equal(await as(a.token,()=> "SELECT count(*) FROM union_engine_lab.my_account_agenda() WHERE source='collective'"),'0');
assert.equal(await as(b.token,()=> "SELECT union_engine_lab.accept_account("+cid+","+offers[1]+")"),'confirmed');
for(const account of [a,b])assert.equal(await as(account.token,()=> "SELECT count(*) FROM union_engine_lab.my_account_agenda() WHERE source='collective' AND source_id="+cid),'1');
assert.equal(await as(owner.token,()=> "SELECT count(*) FROM union_engine_lab.my_account_agenda() WHERE source='collective'"),'0');
// A real scoped PostgREST client must not see the private schemas.
for(const account of [owner,a,b]){
 const result=await account.client.schema('union_engine_lab').from('commitment').select('id');
 assert.ok(result.error,'Private schema unexpectedly exposed');
 const grant=await account.client.from('space_permissions').select('id').limit(1);
 assert.ok(grant.error,'Direct grant access unexpectedly exposed');
}
const version=Number(value(sql('SELECT version FROM union_engine_lab.commitment WHERE id='+cid)));
assert.equal(await as(owner.token,()=> "SELECT union_engine_lab.cancel_account("+cid+","+version+")"),'cancelled');
for(const account of [a,b])assert.equal(await as(account.token,()=> "SELECT count(*) FROM union_engine_lab.my_account_agenda() WHERE source='collective'"),'0');
console.log('PASS: three real local Auth sessions, invite binding, two consents, agenda projections, cancellation and closed client access');

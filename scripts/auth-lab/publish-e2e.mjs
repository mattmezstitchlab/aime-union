// Real local Auth + deployed application handlers, loopback only. No hosted writes.
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import {createClient} from '@supabase/supabase-js';
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY,UNION_DB_CONTAINER}=process.env;
if(!API_URL||!ANON_KEY||!SERVICE_ROLE_KEY||!['127.0.0.1','localhost'].includes(new URL(API_URL).hostname)||UNION_DB_CONTAINER!=='supabase_db_union-auth-local')throw Error('Local-only guard');
Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:API_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY:ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:SERVICE_ROLE_KEY});
const {default:handler}=await import('../../api/universe.js');
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const admin=createClient(API_URL,SERVICE_ROLE_KEY,opts),anon=createClient(API_URL,ANON_KEY,opts);
async function account(){
 const email=randomUUID()+'@example.com',password=randomBytes(24).toString('hex');
 const created=await admin.auth.admin.createUser({email,password,email_confirm:true});
 if(created.error)throw created.error;
 const client=createClient(API_URL,ANON_KEY,opts),login=await client.auth.signInWithPassword({email,password});
 if(login.error)throw login.error;
 return {client,id:login.data.user.id,token:login.data.session.access_token,email};
}
const owner=await account(),other=await account();
const one=async query=>{const r=await query;if(r.error)throw Error(r.error.message);assert.ok(r.data);return r.data};
const workspace=await one(admin.from('workspaces').insert({owner_user_id:owner.id,slug:'publish-e2e-'+randomUUID(),title:'Synthetic workshop',universe:'professionnel',status:'active',branding:{accent:'#112233'},published:false}).select('id,slug').single());
const row=await one(admin.from('publications').insert({workspace_id:workspace.id,title:'Synthetic site',kind:'site',visibility:'private',content:{blocks:[{type:'hero',title:'Approved public title',image:'/images/hero.jpg'}],privateNotes:'PRIVATE SENTINEL',draft_history:{schema:1,revision:1,previous:[{revision:0,saved_at:'2026-01-01',blocks:[{type:'hero',title:'PRIVATE HISTORY'}]}]}}}).select('id').single());
const config={UNION_PUBLIC_SITE_PILOT_ENABLED:'true',UNION_PUBLIC_SITE_PILOT_TARGET:workspace.id+':'+owner.id+':'+workspace.slug};
let enabled=false;
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');let raw='';for await(const chunk of req)raw+=chunk;
 const response={setHeader:(k,v)=>res.setHeader(k,v),status(code){res.statusCode=code;return this},json(body){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body));return this},end(){res.end();return this}};
 try{await handler({method:req.method,headers:req.headers,query:Object.fromEntries(url.searchParams),body:raw?JSON.parse(raw):{},runtimeEnv:{...config,UNION_PUBLIC_SITE_PILOT_ENABLED:enabled?'true':'false'}},response)}catch{res.statusCode=500;res.end('{}')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/api/universe';
async function call(method,account,body,status,query=''){
 const r=await fetch(url+query,{method,headers:{'Content-Type':'application/json',...(account?{Authorization:'Bearer '+account.token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const data=await r.json();assert.equal(r.status,status,method+' '+(body?.operation||body?.action||query)+': '+JSON.stringify(data).slice(0,200));return {data,headers:r.headers};
}
const cmd=(operation,extra={})=>({action:'site-publish-pilot',workspace_id:workspace.id,operation,...extra});
const get=()=>'?workspace='+workspace.slug;
try{
 assert.equal((await call('POST',owner,cmd('status'),200)).data.enabled,false);
 await call('GET',null,null,404,get());
 enabled=true;
 await call('GET',null,null,404,get());
 await call('POST',null,cmd('preview'),401);
 assert.equal((await call('POST',other,cmd('status'),200)).data.enabled,false);
 await call('POST',other,cmd('preview'),403);
 await call('GET',null,null,404,'?workspace=wrong-slug');
 const preview=(await call('POST',owner,cmd('preview'),200)).data.snapshot;
 assert.equal(preview.sourceRevision,1);assert.ok(!JSON.stringify(preview).includes('PRIVATE'));
 await call('POST',owner,cmd('publish',{confirmed:false,snapshot:preview}),400);
 await call('POST',owner,cmd('publish',{confirmed:true,snapshot:{...preview,sourceRevision:999}}),409);
 assert.equal((await call('POST',owner,cmd('publish',{confirmed:true,snapshot:preview}),200)).data.published,true);
 const published=await call('GET',null,null,200,get());
 assert.equal(published.headers.get('cache-control'),'no-store');assert.equal(published.headers.get('x-robots-tag'),'noindex, nofollow');
 assert.equal(published.data.publications[0].content.blocks[0].title,'Approved public title');
 assert.equal(published.data.identity,null);assert.deepEqual(published.data.agenda,[]);assert.ok(!JSON.stringify(published.data).includes('PRIVATE'));
 assert.ok((await anon.from('publications').select('id').eq('id',row.id)).error);
 const outsider=await other.client.from('publications').select('id').eq('id',row.id);
 assert.ok(outsider.error||outsider.data.length===0);
 await call('POST',other,cmd('withdraw',{confirmed:true}),403);
 const save={action:'site-draft-history',operation:'save',workspace_id:workspace.id,id:row.id,expected_revision:1,blocks:[{type:'hero',title:'Updated private draft'}]};
 await call('POST',owner,save,200);
 await call('POST',owner,save,409);
 assert.equal((await call('GET',null,null,200,get())).data.publications[0].content.blocks[0].title,'Approved public title');
 await call('POST',owner,cmd('publish',{confirmed:true,snapshot:preview}),409);
 const next=(await call('POST',owner,cmd('preview'),200)).data.snapshot;
 assert.equal(next.sourceRevision,2);
 await call('POST',owner,cmd('publish',{confirmed:true,snapshot:next}),200);
 assert.equal((await call('GET',null,null,200,get())).data.publications[0].content.blocks[0].title,'Updated private draft');
 enabled=false;await call('GET',null,null,404,get());enabled=true;
 await call('POST',owner,cmd('withdraw',{confirmed:true}),200);
 await call('GET',null,null,404,get());
 const stored=await one(owner.client.from('publications').select('content').eq('id',row.id).single());
 assert.equal(stored.content.draft_history.revision,2);assert.equal(stored.content.privateNotes,'PRIVATE SENTINEL');assert.ok(!Object.hasOwn(stored.content,'public_snapshot'));
 console.log('PASS actual universe API + real local Auth + hosted policy parity: preview, explicit publish, outsider denial, stale revision, draft isolation, kill switch and withdrawal');
}finally{await new Promise(resolve=>server.close(resolve))}

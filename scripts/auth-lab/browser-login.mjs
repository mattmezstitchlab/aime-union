// Disposable Chromium + real local Supabase + actual Cloudflare Pages adapter.
// No hosted credentials, no authentication mocks or session injection.
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createClient} from '@supabase/supabase-js';
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY,UNION_DB_CONTAINER,UNION_BROWSER_TOOLS}=process.env;
if(!API_URL||!ANON_KEY||!SERVICE_ROLE_KEY||!UNION_BROWSER_TOOLS||!['127.0.0.1','localhost'].includes(new URL(API_URL).hostname)||UNION_DB_CONTAINER!=='supabase_db_union-auth-local')throw Error('Local-only guard');
Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:API_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY:ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:SERVICE_ROLE_KEY});
const {onRequest}=await import('../../functions/api/[route].js');
const {chromium}=await import(pathToFileURL(join(UNION_BROWSER_TOOLS,'node_modules/playwright/index.mjs')).href);
const admin=createClient(API_URL,SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
async function account(label){
 const email=randomUUID()+'@example.com',password=randomBytes(24).toString('hex');
 const a=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:'Browser '+label}});
 if(a.error)throw Error('Local account creation failed: '+a.error.message);
 const title='Browser private space '+label+' '+randomUUID().slice(0,8);
 const w=await admin.from('workspaces').insert({owner_user_id:a.data.user.id,slug:'browser-'+randomUUID(),title,universe:'professionnel',status:'active',branding:{accent:'#112233'},published:false}).select('id').single();
 if(w.error)throw Error('Local fixture creation failed: '+w.error.message);
 return {email,password,title,id:w.data.id};
}
const a=await account('A'),b=await account('B');
const dist=resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon'};
const env={NEXT_PUBLIC_SUPABASE_URL:API_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY:ANON_KEY,UNION_PUBLIC_SITE_PILOT_ENABLED:'false',UNION_PUBLIC_WEDDING_ENABLED:'false',UNION_RELATION_PILOT_ENABLED:'true'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname.startsWith('/api/')){
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   const request=new Request('http://127.0.0.1:'+server.address().port+req.url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})});
   const response=await onRequest({request,env,params:{},waitUntil(){}});
   res.writeHead(response.status,Object.fromEntries(response.headers.entries()));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  let file=resolve(dist,'.'+decodeURIComponent(url.pathname));
  if(file!==dist&&!file.startsWith(dist+sep)){res.writeHead(404);res.end();return}
  try{if(!(await stat(file)).isFile())file=join(dist,'index.html')}catch{if(extname(file)){res.writeHead(404);res.end();return}file=join(dist,'index.html')}
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(file));
 }catch{res.writeHead(500,{'Content-Type':'application/json'});res.end('{"error":"Local adapter failure"}')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 const config=await fetch(origin+'/api/universe?action=auth-config');assert.equal(config.status,200);assert.deepEqual(await config.json(),{url:new URL(API_URL).origin,key:ANON_KEY});assert.equal(config.headers.get('cache-control'),'no-store');
 const noAuth=await fetch(origin+'/api/universe');assert.equal(noAuth.status,401);
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
 await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===origin||u.origin===new URL(API_URL).origin||['data:','blob:'].includes(u.protocol)?route.continue():route.abort()});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 async function login(account, expectedPath='/espaces') {
  await page.goto(origin+'/connexion'+(expectedPath==='/espaces'?'':'?next='+encodeURIComponent(expectedPath)),{waitUntil:'domcontentloaded'});
  const submit=page.getByRole('button',{name:'Se connecter',exact:true});
  await submit.waitFor({state:'visible'});
  await page.getByLabel('Adresse e-mail',{exact:true}).fill(account.email);
  await page.getByPlaceholder('••••••••').fill(account.password);
  await page.waitForFunction(()=>[...document.querySelectorAll('button[type="submit"]')].some(b=>!b.disabled));
  assert.equal(await page.getByText('Mode démonstration',{exact:true}).count(),0);
  await submit.click();await page.waitForURL(origin+expectedPath);
  if(expectedPath==='/espaces') await page.getByText(account.title,{exact:true}).first().waitFor({state:'visible'});
 }
 await login(a);
 // Exercise real authenticated navigation without injecting a session or mock data.
 for(const [width,height] of [[320,568],[390,844],[640,360],[768,1024],[820,1180],[1024,768],[1180,820],[1280,900]]){
  await page.setViewportSize({width,height});
  const dock=page.getByRole('group',{name:'Commandes de mon espace',exact:true});
  await dock.waitFor({state:'visible'});
  assert.equal(await dock.getByRole('button').count(),3,'Only AI + ME is persistent');
  async function fits(locator,label){
   await locator.waitFor({state:'visible'});
   const b=await locator.boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,label+' outside viewport '+JSON.stringify(b)+' at '+width+'x'+height);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.ok(overflow<=2,label+' document overflow '+overflow+' at '+width+'x'+height);
  }
  await fits(dock,'AI + ME');
  for(const name of ['Bibliothèque des outils','Créer ou modifier','Mes informations']){
   await dock.getByRole('button',{name,exact:true}).click();
   const panel=page.locator('#union-workspace-panel');await fits(panel,name);
   assert.equal(await panel.count(),1);
   const bottom=await dock.boundingBox(),bounds=await panel.boundingBox();assert.ok(bounds.y+bounds.height<=bottom.y+2,'Panel covers command dock');
   if(name==='Mes informations'){
    await panel.getByRole('button',{name:/^Mon identité/}).click();await panel.getByLabel('Nom affiché',{exact:true}).waitFor();await fits(panel,'ME identity');
    await panel.getByRole('button',{name:'Toutes mes informations'}).click();await panel.getByRole('button',{name:/^Mon identité/}).waitFor();
   }
   if(name==='Bibliothèque des outils'){
    await panel.getByRole('button',{name:/^Agenda Temps/}).click();
    const pulse=page.locator('#aime-pulse-panel');await fits(pulse,'Agenda PULSE');
    await pulse.getByRole('button',{name:'Fermer PULSE',exact:true}).click();
   }else await panel.getByRole('button',{name:'Fermer le panneau',exact:true}).click();
   await panel.waitFor({state:'detached'});
  }
  await page.getByRole('button',{name:'Mes espaces',exact:true}).click();await fits(page.locator('#north-spaces'),'NORTH spaces');await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Menu',exact:true}).click();await fits(page.locator('#union-capsule-menu'),'NORTH menu');await page.keyboard.press('Escape');
  console.log('PASS authenticated responsive '+width+'x'+height+' · AI + ME, ME identity, PULSE and NORTH');
 }
 await page.setViewportSize({width:1280,height:900});
 const landingReads=[];const track=req=>{if(new URL(req.url()).pathname==='/api/universe'&&!new URL(req.url()).searchParams.has('action'))landingReads.push(req.url())};page.on('request',track);
 await page.goto(origin+'/');await page.locator('#atelier').waitFor({state:'visible'});await page.getByRole('region',{name:'Découvrir les univers AIME®'}).waitFor();
 assert.equal(await page.getByText(a.title,{exact:true}).count(),0);assert.equal(await page.getByText(b.title,{exact:true}).count(),0);assert.deepEqual(landingReads,[]);page.off('request',track);
 await page.goto(origin+'/espaces');await page.getByText(a.title,{exact:true}).first().waitFor({state:'visible'});
 assert.equal(await page.getByText(b.title,{exact:true}).count(),0);
 await page.reload();await page.getByText(a.title,{exact:true}).first().waitFor({state:'visible'});
 await page.getByRole('button',{name:'Menu',exact:true}).click();
 await page.getByRole('button',{name:'Se déconnecter',exact:true}).click();await page.waitForURL(origin+'/connexion');
 await login(b);
 assert.equal(await page.getByText(a.title,{exact:true}).count(),0);
 await page.getByRole('button',{name:'Rechercher dans UNION',exact:true}).click();
 const search=page.getByRole('textbox',{name:'Rechercher dans UNION',exact:true});await search.fill(a.title);await page.getByText('Aucun résultat.',{exact:false}).waitFor({state:'visible'});
 await search.fill(b.title);await page.getByRole('link',{name:new RegExp(b.title)}).waitFor({state:'visible'});
 await page.keyboard.press('Escape');
 await page.goto(origin+'/espaces?space='+a.id);await page.getByText('Cet espace n’est pas disponible dans votre compte.',{exact:true}).waitFor({state:'visible'});
 assert.equal(await page.getByText(a.title,{exact:true}).count(),0);
 // Create a genuinely empty workspace through the actual authenticated UI.
 await page.goto(origin+'/espaces');
 await page.getByText(b.title,{exact:true}).first().waitFor({state:'visible'});
 const newTitle='Atelier vierge '+randomUUID().slice(0,8);
 await page.getByRole('button',{name:'Mes espaces',exact:true}).click();
 await page.locator('#north-spaces').getByRole('button',{name:'Créer un espace',exact:true}).click();
 await page.getByLabel('Nom de l’espace',{exact:true}).fill(newTitle);
 await page.getByRole('button',{name:'Créer l’espace',exact:true}).click();
 await page.getByText(newTitle,{exact:true}).first().waitFor({state:'visible'});
 const result=await admin.from('workspaces').select('id,slug,owner_user_id,published').eq('title',newTitle).single();
 assert.equal(result.error,null);assert.equal(result.data.published,false);
 const original=await admin.from('workspaces').select('owner_user_id').eq('id',b.id).single();
 assert.equal(original.error,null);assert.equal(result.data.owner_user_id,original.data.owner_user_id);
 const publications=await admin.from('publications').select('id,content,visibility').eq('workspace_id',result.data.id);
 assert.equal(publications.error,null);assert.deepEqual(publications.data,[]);
 await page.goto(origin+'/apercu/'+result.data.slug);await page.getByText('Aperçu privé · Modèle vierge non enregistré · '+newTitle,{exact:true}).waitFor();
 assert.doesNotMatch(await page.locator('body').innerText(),/Camille & Étienne|Domaine de la Verrerie|Prestation sur mesure|Simuler la demande/);
 assert.equal((await fetch(origin+'/api/universe?workspace='+encodeURIComponent(result.data.slug))).status,404);
 console.log('PASS real browser workspace creation: correct owner, no auto-seeded publications, blank private preview, public access denied');
 await page.goto(origin+'/pro/portfolio');
 await page.getByRole('heading',{name:'Créer mon profil professionnel'}).waitFor();
 const profileName='Activité privée '+randomUUID().slice(0,8);
 await page.getByLabel('Nom de l’activité',{exact:true}).fill(profileName);
 await page.getByRole('button',{name:'Créer mon profil',exact:true}).click();
 await page.getByRole('heading',{name:'Mes prestations & références'}).waitFor();
 const profiles=await admin.from('providers').select('id,user_id,published,services,portfolio,slug').eq('business_name',profileName);
 assert.equal(profiles.error,null);assert.equal(profiles.data.length,1);assert.equal(profiles.data[0].user_id,original.data.owner_user_id);assert.equal(profiles.data[0].published,false);assert.deepEqual(profiles.data[0].services,[]);assert.deepEqual(profiles.data[0].portfolio,[]);
 assert.equal((await fetch(origin+'/api/provider?slug='+profiles.data[0].slug)).status,404);
 await page.goto(origin+'/rejoindre?token=legacy');await page.getByRole('heading',{name:'Invitations indisponibles'}).waitFor();
 console.log('PASS actual private professional profile creation without invitation; legacy invitation UI closed');
 await page.goto(origin+'/booking?space='+result.data.id+'#suivi');
 const intake=page.locator('#suivi');await intake.getByRole('button',{name:'Nouvelle demande'}).click();
 const requestTitle='Demande privée '+randomUUID().slice(0,8);
 await intake.getByLabel('Titre de la demande',{exact:true}).fill(requestTitle);
 await intake.getByLabel('Besoin exprimé (note privée)',{exact:true}).fill('Préparer un rendez-vous');
 await intake.getByRole('button',{name:'Enregistrer',exact:true}).click();
 await intake.getByRole('heading',{name:requestTitle,exact:true}).waitFor();
 const request=await admin.from('publications').select('id,content,visibility').eq('workspace_id',result.data.id).eq('kind','project-intake').single();
 assert.equal(request.error,null);assert.equal(request.data.visibility,'private');
 await intake.getByRole('button',{name:'Planifier un rendez-vous'}).click();
 await intake.getByLabel('Début du rendez-vous',{exact:true}).fill('2027-07-14T10:00');
 await intake.getByLabel('Fin du rendez-vous (facultative)',{exact:true}).fill('2027-07-14T11:00');
 await intake.getByRole('button',{name:'Enregistrer le rendez-vous'}).click();
 await intake.getByText('Rendez-vous liés · 1',{exact:true}).waitFor();
 const meeting=await admin.from('agenda_entries').select('*').eq('source','intake-manual').eq('source_id',request.data.id).single();
 assert.equal(meeting.error,null);assert.equal(meeting.data.subject_user_id,original.data.owner_user_id);assert.equal(meeting.data.workspace_id,result.data.id);assert.equal(meeting.data.visibility,'private');
 await page.goto(origin+'/agenda-personnel?space='+result.data.id);await page.getByText(requestTitle,{exact:true}).waitFor();await page.getByRole('link',{name:'Voir la demande',exact:true}).waitFor();
 const outsider=createClient(API_URL,ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const session=await outsider.auth.signInWithPassword({email:a.email,password:a.password});assert.equal(session.error,null);
 const foreign=await outsider.from('agenda_entries').select('id').eq('id',meeting.data.id);assert.equal(foreign.error,null);assert.deepEqual(foreign.data,[]);
 const forged=await fetch(origin+'/api/universe',{method:'POST',headers:{authorization:'Bearer '+session.data.session.access_token,'content-type':'application/json'},body:JSON.stringify({action:'agenda-personal',operation:'create',workspace_id:a.id,intake_id:request.data.id,title:'Foreign request',starts_at:'2027-07-14T10:00:00Z',ends_at:'2027-07-14T11:00:00Z'})});
 assert.equal(forged.status,404);
 console.log('PASS genuine intake, linked private appointment, agenda projection and denial to outsider');
 // Real relation UI with two independently authenticated accounts; no token in URL.
 await page.goto(origin+'/relations?space='+result.data.id+'&intake='+request.data.id);
 await page.getByLabel('Adresse e-mail du destinataire').fill(a.email);
 await page.getByLabel('Titre partagé',{exact:true}).fill('Suivi partagé');
 await page.getByLabel('Message partagé',{exact:true}).fill('Information choisie pour le client');
 await page.getByRole('button',{name:'Créer l’invitation',exact:true}).click();
 const invitation=page.getByLabel('Code créé');await invitation.waitFor();const code=await invitation.inputValue();assert.match(code,/^[a-f0-9]{64}$/);
 const direct=await outsider.rpc('union_relation_pilot',{p_actor:original.data.owner_user_id,p_verified_email:b.email,p_command:{action:'relation-list'}});assert.ok(direct.error);
 const unknown=await fetch(origin+'/api/universe',{method:'POST',headers:{authorization:'Bearer '+session.data.session.access_token,'content-type':'application/json'},body:JSON.stringify({action:'relation-list',actor_id:original.data.owner_user_id})});assert.equal(unknown.status,400);
 await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('button',{name:'Se déconnecter',exact:true}).click();await page.waitForURL(origin+'/connexion');
 await login(a, '/relations?space='+result.data.id+'&intake='+request.data.id);await page.goto(origin+'/relations');
 await page.getByText('Aucune relation partagée.',{exact:true}).waitFor();
 await page.getByLabel('Code d’invitation',{exact:true}).fill(code);
 await page.getByRole('button',{name:'Accepter l’invitation',exact:true}).click();
 await page.getByRole('heading',{name:'Suivi partagé',exact:true}).waitFor();
 assert.equal(await page.getByText('Préparer un rendez-vous',{exact:true}).count(),0);
 await page.getByRole('button',{name:'Confirmer la lecture',exact:true}).click();
 await page.getByText('Version 1 · Lecture confirmée',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('button',{name:'Se déconnecter',exact:true}).click();await page.waitForURL(origin+'/connexion');
 await login(b, '/relations');await page.goto(origin+'/relations');await page.getByText('Version 1 · Lecture confirmée',{exact:true}).waitFor();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Révoquer',exact:true}).click();await page.getByText('Partagé par vous · Révoquée',{exact:true}).waitFor();
 const fresh=await outsider.auth.signInWithPassword({email:a.email,password:a.password});assert.equal(fresh.error,null);
 const after=await fetch(origin+'/api/universe',{method:'POST',headers:{authorization:'Bearer '+fresh.data.session.access_token,'content-type':'application/json'},body:JSON.stringify({action:'relation-list'})});
 assert.equal(after.status,200);assert.deepEqual((await after.json()).items,[]);
 env.UNION_RELATION_PILOT_ENABLED='false';
 const closed=await fetch(origin+'/api/universe',{method:'POST',headers:{authorization:'Bearer '+fresh.data.session.access_token,'content-type':'application/json'},body:JSON.stringify({action:'relation-list'})});assert.equal(closed.status,503);
 console.log('PASS actual relation UI, verified recipient, private projection, direct RPC denial, acknowledgement, revocation and kill switch');
 assert.deepEqual(errors,[]);
 console.log('PASS real Chromium sign-in, session reload, global sign-out, account switch, private search and workspace isolation');
 await context.close();
}finally{await browser?.close();await new Promise(r=>server.close(r))}

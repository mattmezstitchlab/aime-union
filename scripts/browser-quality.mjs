// Chromium smoke on local built assets, no real accounts or external calls.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {UNIVERSES} from '../api/_universes.js';
import {PROFESSIONS} from '../src/lib/professionRegistry.ts';
const toolDir=process.env.UNION_BROWSER_TOOLS;
if(!toolDir)throw Error('Isolated Playwright directory required');
const {chromium}=await import(pathToFileURL(join(toolDir,'node_modules/playwright/index.mjs')).href);
const origin='http://127.0.0.1:4173',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;const failures=[],results=[];
async function check(label,fn){try{await fn();results.push({label,ok:true});console.log('PASS '+label)}catch(e){results.push({label,ok:false,error:String(e.message).slice(0,400)});failures.push(label);console.log('FAIL '+label+': '+e.message)}}
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(origin)).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,500))}assert.ok(ready,'Local Vite server did not start');
 await mkdir('quality-browser',{recursive:true});browser=await chromium.launch({headless:true});
 for(const width of [390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  await context.route('**/*',route=>{const url=new URL(route.request().url());return url.origin===origin||['data:','blob:'].includes(url.protocol)?route.continue():route.abort()});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  async function visit(path){errors.length=0;await page.goto(origin+path,{waitUntil:'domcontentloaded'});await page.locator('#root').waitFor({state:'visible'});await page.locator('h1').first().waitFor({state:'visible'});await page.evaluate(()=>document.fonts.ready);assert.equal(errors.length,0,errors.join('; '));}
  async function overflow(){const dims=await page.evaluate(()=>({actual:document.documentElement.scrollWidth,width:document.documentElement.clientWidth}));assert.ok(dims.actual<=dims.width+2,'Horizontal overflow '+JSON.stringify(dims))}
  await check(width+'px landing, keyboard and device previews',async()=>{
   await visit('/');await page.getByRole('link',{name:'Aller au contenu principal'}).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#univers');
   const hero=page.getByRole('region',{name:'Découvrir les univers AIME®'});const scale=hero.getByRole('slider',{name:'Choisir un univers'});await scale.focus();await page.keyboard.press('Home');for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');assert.match(await scale.getAttribute('aria-valuetext'),/Artiste/);const segments=hero.getByRole('group',{name:'Choisir un univers par segment',exact:true});const association=segments.getByRole('button',{name:/^Association — /});await association.click();assert.match(await scale.getAttribute('aria-valuetext'),/Association/);assert.equal(await association.getAttribute('aria-pressed'),'true');await association.press('ArrowLeft');assert.match(await scale.getAttribute('aria-valuetext'),/Artiste/);const north=page.getByRole('navigation',{name:'Navigation UNION',exact:true});const mode=north.getByRole('group',{name:'Échelle PULSE'});await mode.getByRole('button',{name:'Métiers',exact:true}).click();await hero.getByRole('slider',{name:'Choisir un métier'}).waitFor();assert.equal(await hero.getByRole('group',{name:'Échelle PULSE'}).count(),0);await mode.getByRole('button',{name:'Univers',exact:true}).click();await scale.waitFor();await scale.focus();await page.keyboard.press('Home');for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');assert.equal(await hero.getByRole('link',{name:'Artiste',exact:true}).getAttribute('href'),'/univers/artiste');
   await page.locator('#minisite').scrollIntoViewIfNeeded();
   const iframe=page.locator('#minisite iframe').first();await iframe.waitFor({state:'visible'});await iframe.contentFrame().locator('[data-union-embedded-example="desktop"]').waitFor({state:'attached'});
   await page.getByRole('button',{name:'Voir la page mobile en entier'}).click();await page.locator('#union-mobile-full iframe').waitFor({state:'visible'});await page.locator('#union-mobile-full iframe').contentFrame().locator('[data-union-embedded-example="mobile-full"]').waitFor({state:'attached'});
   await page.getByRole('button',{name:'Replier la page mobile'}).click();
   const workshop=page.locator('#atelier');await workshop.scrollIntoViewIfNeeded();assert.equal(await workshop.getByText('Privé',{exact:true}).count(),1);assert.equal(await workshop.getByRole('link',{name:'Créer mon espace'}).getAttribute('href'),'/connexion?next=%2Fespaces');const agendaLink=workshop.getByRole('link',{name:/Mon agenda/});assert.equal(await agendaLink.count(),1);const beforePortal=page.url();const privateReads=[];const track=req=>{if(new URL(req.url()).pathname==='/api/universe')privateReads.push(req.url())};page.on('request',track);await agendaLink.click();await page.getByText('Connectez-vous pour utiliser cet outil avec vos données personnelles.',{exact:true}).waitFor();assert.equal(page.url(),beforePortal);assert.deepEqual(privateReads,[]);await page.locator('#union-capsule-menu').getByRole('button',{name:'Épingler · STACK',exact:true}).click();await page.locator('#union-capsule-menu').getByRole('button',{name:'Booking',exact:true}).click();assert.equal(page.url(),beforePortal);assert.equal(await page.locator('#union-capsule-menu').getByText('Connectez-vous pour utiliser cet outil avec vos données personnelles.',{exact:true}).filter({visible:true}).count(),2);await page.locator('#union-capsule-menu').getByRole('button',{name:'Quitter STACK',exact:true}).click();await page.locator('#union-capsule-menu').getByRole('button',{name:'Fermer',exact:true}).click();page.off('request',track);const nav=page.getByRole('navigation',{name:'Navigation UNION',exact:true});assert.equal(await nav.count(),1);assert.equal(await page.getByRole('navigation',{name:'Navigation principale',exact:true}).count(),0);assert.equal(await nav.evaluate(el=>{let p=el;while(p&&getComputedStyle(p).position!=='fixed')p=p.parentElement;return p?'fixed':'missing'}),'fixed');await nav.getByRole('button',{name:'Menu',exact:true}).click();const menu=page.locator('#union-capsule-menu');await menu.getByRole('button',{name:'Métiers',exact:true}).click();await menu.getByRole('combobox',{name:'Famille de métiers'}).selectOption('Création & numérique');assert.equal(await menu.getByRole('link',{name:'Designer UX/UI',exact:true}).count(),1);assert.equal(await menu.getByRole('link',{name:'Coiffeur',exact:true}).count(),0);await page.keyboard.press('Escape');assert.equal(await menu.count(),0);await overflow();assert.equal(errors.length,0,errors.join('; '));await page.screenshot({path:'quality-browser/landing-'+width+'.png'});
  });
  await check(width+'px profession search and example',async()=>{
   await visit('/metiers');await page.getByRole('textbox',{name:'Rechercher un métier'}).fill('saxophoniste');await page.getByRole('link',{name:/Musicien \/ saxophoniste/}).waitFor();await overflow();
   await visit('/metiers/musicien/exemple');await overflow();await page.screenshot({path:'quality-browser/metier-'+width+'.png'});
  });
  await check(width+'px universe and wedding templates',async()=>{await visit('/univers/artiste/exemple');await overflow();await visit('/univers/mariage/exemple');await overflow();await page.screenshot({path:'quality-browser/mariage-'+width+'.png'})});
  await check(width+'px protected routes redirect',async()=>{for(const path of ['/espaces','/booking','/relations','/journal-studio','/design-system']){await page.goto(origin+path,{waitUntil:'domcontentloaded'});await page.waitForURL(origin+'/connexion');assert.equal(errors.length,0,errors.join('; '));await page.getByRole('button',{name:'Se connecter',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Se connecter',exact:true}).isEnabled(),false);assert.equal(await page.getByText('Mode démonstration',{exact:true}).count(),0);}await overflow()});
  if(width===1440){
   const forbidden=/Mode démonstration|Pré-remplir le compte démo|Simuler la demande|Essayer dans ONE|Exemple fictif|Camille & Étienne|Domaine de la Verrerie/;
   async function verifyPublic(path,workshop){await visit(path);assert.doesNotMatch(await page.locator('body').innerText(),forbidden,path);assert.equal(await page.locator(workshop?'#atelier':'main').count()>0,true,path);assert.equal(await page.getByRole('navigation',{name:'Navigation UNION',exact:true}).count(),1,path);await overflow()}
   for(const u of UNIVERSES){
    await check('univers '+u.id+' — landing + modèle vierge',async()=>{await verifyPublic(u.id==='mariage'?'/mariage':'/univers/'+u.id,true);await verifyPublic('/univers/'+u.id+'/exemple',false)});
   }
   for(const p of PROFESSIONS){
    await check('métier '+p.id+' — landing + modèle vierge',async()=>{await verifyPublic('/metiers/'+p.id,true);await verifyPublic('/metiers/'+p.id+'/exemple',false)});
   }
   await check('Ancienne URL mariage redirigée vers le modèle vierge',async()=>{await visit('/site/demonstration');assert.equal(new URL(page.url()).pathname,'/univers/mariage/exemple');assert.doesNotMatch(await page.locator('body').innerText(),forbidden)});
   const protectedPaths=['/espaces','/plus','/agenda-personnel','/relations','/booking','/shop','/design-system','/control','/journal-studio','/apercu/inconnu','/studio',...['editeur','invites','plan-de-table','planning','taches','budget','idees','communication','messages','prestataires','jour-j','reglages'].map(p=>'/studio/'+p),'/pro',...['agenda','mariages','demandes','missions','jour-j','documents','budget','messages','portfolio','espaces','mini-site','reglages'].map(p=>'/pro/'+p)];
   for(const path of protectedPaths)await check('Protection '+path,async()=>{errors.length=0;await page.goto(origin+path,{waitUntil:'domcontentloaded'});await page.waitForURL(origin+'/connexion');await page.getByRole('button',{name:'Se connecter',exact:true}).waitFor();assert.doesNotMatch(await page.locator('body').innerText(),forbidden,path);assert.deepEqual(errors,[])});
  }
  await context.close();
 }
}finally{await browser?.close();server.kill();await mkdir('quality-browser',{recursive:true});await (await import('node:fs/promises')).writeFile('quality-browser/results.json',JSON.stringify(results,null,2))}
assert.equal(failures.length,0,failures.join('; '));console.log('PASS Chromium public smoke: 3 viewport widths; not an authenticated or hosted browser recipe.');

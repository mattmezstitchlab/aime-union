import {useEffect,useState,type ReactNode} from 'react';
import {useSearchParams} from 'react-router-dom';
import {X,Plus} from 'lucide-react';
import type {Space,SpacesPayload} from '../contexts/SpacesContext';
import {UNIVERSES} from '../lib/universes';
import {PROFESSIONS} from '../lib/professionRegistry';
import {workspaceTools} from '../lib/workshopRegistry';
import WorkspaceToolLibrary from './WorkspaceToolLibrary';
import WorkspaceIdentity from './WorkspaceIdentity';
import Memoria from './Memoria';
import HumanIntentions from './HumanIntentions';
import AccessPreferences,{useAccess} from './AccessPreferences';
import {WORKSPACE_COMMAND,NORTH_OPEN,WORKSPACE_PANEL_STATE} from '../lib/capsuleEvents';
import WorkspacePanel from './WorkspacePanel';
import WorkspaceInfoForm from './WorkspaceInfoForm';
import PersonalAgenda from '../pages/PersonalAgenda';
import Booking from '../pages/Booking';
import Shop from '../pages/Shop';
import JournalStudio from '../pages/JournalStudio';
import Relations from '../pages/Relations';
import PlusStudio from '../pages/PlusStudio';
import ProMiniSite from '../pages/pro/ProMiniSite';
import {ProProvider} from '../contexts/ProContext';
import {StudioProvider} from '../contexts/StudioContext';
import Dashboard from '../pages/studio/Dashboard';
import {apiSend} from '../lib/api';
import {Button,useToast} from './ui';
import './workspace-tools.css';

const colors:Record<string,string>={identity:'#a5b4fc',site:'#d8b4fe',time:'#93c5fd',booking:'#86efac',shop:'#6ee7b7',journal:'#c4b5fd',memoria:'#d4b28c',wedding:'#f9a8d4',relations:'#fda4af',one:'#67e8f9'};
export default function SpaceHero({space,data,owned,refresh,requestedField,heroNavigation}:{space:Space;data:SpacesPayload;heroNavigation?:ReactNode;owned:boolean;refresh:()=>Promise<void>;requestedField?:string}){
 const {mode}=useAccess();
 const universe=UNIVERSES.find(u=>u.id===space.universe);
 const profession=PROFESSIONS.find(p=>p.id===(space.branding?.profession as {id?:string}|undefined)?.id);
 const tools=owned?workspaceTools(space.universe,profession,space.branding):[];
 const slides=[{id:'identity',label:'Identité',description:'Votre espace de travail'},...tools];
 const [selected,setSelected]=useState('identity');
 const [visited,setVisited]=useState<string[]>(['site']);
 function select(id:string){setSelected(id);setVisited(v=>v.includes(id)?v:[...v,id]);if(id==='site')requestAnimationFrame(()=>document.getElementById('workspace-minisite')?.scrollIntoView({block:'start'}));}
 const [busy,setBusy]=useState(false);
 const [params,setParams]=useSearchParams();
 const [panel,setPanel]=useState<'ai'|'create'|'me'|null>(requestedField?'me':null);
 useEffect(()=>{const next=params.get('panel');if(next==='ai'||next==='create'||next==='me'){setPanel(next);const clean=new URLSearchParams(params);clean.delete('panel');setParams(clean,{replace:true})}},[params,setParams]);
 useEffect(()=>{window.dispatchEvent(new CustomEvent(WORKSPACE_PANEL_STATE,{detail:panel}));return()=>{window.dispatchEvent(new CustomEvent(WORKSPACE_PANEL_STATE,{detail:null}))}},[panel]);
 useEffect(()=>{const close=()=>setPanel(null);window.addEventListener(NORTH_OPEN,close);return()=>window.removeEventListener(NORTH_OPEN,close)},[]);
 useEffect(()=>{const handle=(event:Event)=>{const cmd=(event as CustomEvent).detail;if(cmd==='ai'||cmd==='create'||cmd==='me'){setPanel(v=>v===cmd?null:cmd);return}setPanel(null);if(typeof cmd==='string'&&cmd.startsWith('tool:'))select(cmd.slice(5));};window.addEventListener(WORKSPACE_COMMAND,handle);return()=>window.removeEventListener(WORKSPACE_COMMAND,handle)},[]);
 const {toast}=useToast();
 const current=slides.find(s=>s.id===selected)||slides[0];
 const catalog=space.branding?.catalogLink as {version?:number;mode?:string;universe?:string}|undefined;
 const linked=catalog?.version===1&&catalog.mode==='live'&&catalog.universe===space.universe;
 async function catalogAction(operation:'link'|'unlink'|'reset'){
  if(busy||!owned)return;
  if(operation==='reset'&&!window.confirm('Retirer les personnalisations de vocabulaire de cet espace ?'))return;
  setBusy(true);try{await apiSend('/api/universe','POST',{action:'catalog-link',workspace_id:space.id,operation,confirmed:operation==='reset'});await refresh();toast('Vocabulaire enregistré.')}catch(e){toast(e instanceof Error?e.message:'Modification impossible.','error')}finally{setBusy(false)}
 }
 const order=['site','time','booking','shop','relations','journal','memoria','wedding','one'];
 const orderedTools=[...tools].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 const toolbox=<>
  {owned&&<section aria-label="La boîte à outils" className="mx-auto max-w-[1500px] border-b border-line px-5 py-5 sm:px-8"><h2 className="text-2xl font-extrabold uppercase tracking-tight">La boîte à outils.</h2><div className={mode==='essential'?'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2':'mt-3 grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'}>{orderedTools.map(t=><button type="button" key={t.id} aria-pressed={current.id===t.id} onClick={()=>select(current.id===t.id?'identity':t.id)} className={"min-w-0 rounded-md border p-3 text-left hover:bg-sand focus-visible:outline focus-visible:outline-2 "+(current.id===t.id?"border-ink bg-sand":"border-line")}><span className="block h-1 w-8" style={{background:colors[t.id]}}/><span className={mode==='essential'?'mt-2 block text-base font-bold':'mt-2 block text-sm font-bold'}>{mode==='essential'?({site:'Mon site',time:'Mes rendez-vous',booking:'Mes prestations',shop:'Mes ressources',journal:'Mes articles',memoria:'Mes souvenirs',relations:'Mes contacts',wedding:'Mon mariage',one:'Mes vues'} as Record<string,string>)[t.id]||t.label:t.label}</span><span className={mode==='essential'?'mt-1 block text-sm text-muted':'mt-1 block text-xs text-muted'}>{t.description}</span></button>)}</div></section>}
  {owned&&tools.filter(t=>t.id!=='site'&&visited.includes(t.id)).map(t=><div key={t.id} hidden={current.id!==t.id}><section className="workspace-instrument m-3 min-w-0 rounded-lg border border-line bg-white sm:m-5" aria-label={t.label}><header className="flex items-center justify-between gap-2 border-b border-line bg-sand px-4 py-3"><div className="flex min-w-0 items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{background:colors[t.id]}}/><h3 className="truncate text-base font-bold">{t.label}</h3></div><button type="button" aria-label="Fermer l’outil" onClick={()=>select("identity")} className="grid h-10 w-10 shrink-0 place-items-center rounded hover:bg-white"><X size={18}/></button></header><div className="workspace-instrument-body min-w-0 bg-white text-ink" data-workspace-native-tool={t.id}>{t.id==='time'?<PersonalAgenda workspaceMode/>:t.id==='booking'?<Booking workspaceMode/>:t.id==='shop'?<Shop workspaceMode/>:t.id==='memoria'?<Memoria space={space} data={data} refresh={refresh}/>:t.id==='journal'?<JournalStudio workspaceMode/>:t.id==='relations'?<Relations workspaceMode/>:t.id==='one'?<PlusStudio workspaceMode/>:t.id==='wedding'?<StudioProvider><Dashboard/></StudioProvider>:null}</div></section></div>)}
 </>;
 return <section aria-label="Atelier de l’espace" data-space-hero className="min-w-0 bg-white">
  {owned?<ProProvider><ProMiniSite workspaceMode workspaceTools={toolbox} heroNavigation={heroNavigation}/></ProProvider>:<div className="p-5"><h2 className="text-2xl font-bold">{space.title}</h2><p className="text-sm text-muted">{universe?.label||space.universe} · Espace partagé</p>{heroNavigation}</div>}
  {panel==='create'&&<WorkspacePanel title="Créer ou modifier" subtitle={space.title} onClose={()=>setPanel(null)}><div className="union-mega-grid">{owned&&<button type="button" className="union-mega-tile" onClick={()=>window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:'edit'}))}><span className="union-mega-icon"><Plus size={22}/></span><span className="union-mega-copy"><strong>Section de vitrine</strong><span>Modifier le contenu de votre site.</span></span></button>}{tools.filter(t=>['time','booking','shop','journal','memoria'].includes(t.id)).map(t=><button type="button" key={t.id} className="union-mega-tile" onClick={()=>{select(t.id);setPanel(null);requestAnimationFrame(()=>document.querySelector('[data-workspace-native-tool="'+t.id+'"]')?.scrollIntoView({block:'start'}))}}><span className="union-mega-icon"><Plus size={22}/></span><span className="union-mega-copy"><strong>{{time:'Rendez-vous',booking:'Prestation',shop:'Ressource',journal:'Article',memoria:'Souvenir'}[t.id as 'time'|'booking'|'shop'|'journal'|'memoria']}</strong><span>Ouvrir l’outil correspondant</span></span></button>)}</div>{!owned&&<p className="text-sm text-muted">Création réservée au propriétaire de cet espace.</p>}</WorkspacePanel>}
  {panel==='ai'&&<WorkspacePanel title="Mes outils" subtitle={space.title} onClose={()=>setPanel(null)}><WorkspaceToolLibrary onOpen={()=>setPanel(null)}/></WorkspacePanel>}
  {panel==='me'&&<WorkspacePanel title="Moi et mon espace" subtitle={space.title} onClose={()=>setPanel(null)}>
    <p className="mb-4 text-sm text-muted">Retrouvez vos informations personnelles et les réglages de cet espace.</p>
    <details className="mb-3 rounded-lg border border-line p-3"><summary className="min-h-11 cursor-pointer py-2 text-base font-bold">1. Mon identité</summary><div className="mt-3"><WorkspaceIdentity identity={data.identity} refresh={refresh}/></div></details>
    {owned&&<details open={requestedField?true:undefined} className="mb-3 rounded-lg border border-line p-3"><summary className="min-h-11 cursor-pointer py-2 text-base font-bold">2. Cet espace</summary><div className="mt-3"><WorkspaceInfoForm key={space.id} space={space} requestedField={requestedField}/></div></details>}
    {owned&&<details className="mb-3 rounded-lg border border-line p-3"><summary className="min-h-11 cursor-pointer py-2 text-base font-bold">3. Mes intentions et échanges</summary><HumanIntentions key={space.id} space={space} refresh={refresh}/></details>}
    <details className="mb-3 rounded-lg border border-line p-3"><summary className="min-h-11 cursor-pointer py-2 text-base font-bold">4. Mon confort de lecture</summary><AccessPreferences/></details>
    {owned&&universe&&<details className="mt-4 border-t border-line pt-3"><summary className="cursor-pointer text-sm font-semibold">Vocabulaire</summary><p className="mt-2 text-xs text-muted">{linked?'Lié au catalogue':'Personnalisé'}</p><div className="mt-2 flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={busy} onClick={()=>catalogAction(linked?'unlink':'link')}>{linked?'Figer les termes':'Lier au catalogue'}</Button>{linked&&<Button size="sm" variant="outline" disabled={busy} onClick={()=>catalogAction('reset')}>Hériter de tous les termes</Button>}</div></details>}
  </WorkspacePanel>}

 </section>
}

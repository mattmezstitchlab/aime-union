import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import type {Space,SpacesPayload} from '../contexts/SpacesContext';
import {UNIVERSES} from '../lib/universes';
import {PROFESSIONS} from '../lib/professionRegistry';
import {relevantWorkshopTools} from '../lib/workshopRegistry';
import ProfessionDetails from './ProfessionDetails';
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

const colors:Record<string,string>={identity:'#a5b4fc',site:'#d8b4fe',time:'#93c5fd',booking:'#86efac',shop:'#6ee7b7',journal:'#c4b5fd',wedding:'#f9a8d4',relations:'#fda4af',one:'#67e8f9'};
export default function SpaceHero({space,data,owned,refresh,requestedField}:{space:Space;data:SpacesPayload;owned:boolean;refresh:()=>Promise<void>;requestedField?:string}){
 const universe=UNIVERSES.find(u=>u.id===space.universe);
 const profession=PROFESSIONS.find(p=>p.id===(space.branding?.profession as {id?:string}|undefined)?.id);
 const tools=owned?relevantWorkshopTools(space.universe,profession).filter(t=>t.id!=='spaces'):[];
 const slides=[{id:'identity',label:'Identité',description:'Votre espace de travail'},...tools];
 const [selected,setSelected]=useState('identity');
 const [visited,setVisited]=useState<string[]>(['site']);
 function select(id:string){setSelected(id);setVisited(v=>v.includes(id)?v:[...v,id]);if(id==='site')requestAnimationFrame(()=>document.getElementById('workspace-minisite')?.scrollIntoView({block:'start'}));}
 const [busy,setBusy]=useState(false);
 const {toast}=useToast();
 const current=slides.find(s=>s.id===selected)||slides[0];
 const publications=data.publications.filter(p=>p.workspace_id===space.id);
 const agenda=(data.agenda||[]).filter(a=>a.workspace_id===space.id);
 const catalog=space.branding?.catalogLink as {version?:number;mode?:string;universe?:string}|undefined;
 const linked=catalog?.version===1&&catalog.mode==='live'&&catalog.universe===space.universe;
 async function catalogAction(operation:'link'|'unlink'|'reset'){
  if(busy||!owned)return;
  if(operation==='reset'&&!window.confirm('Retirer les personnalisations de vocabulaire de cet espace ?'))return;
  setBusy(true);try{await apiSend('/api/universe','POST',{action:'catalog-link',workspace_id:space.id,operation,confirmed:operation==='reset'});await refresh();toast('Vocabulaire enregistré.')}catch(e){toast(e instanceof Error?e.message:'Modification impossible.','error')}finally{setBusy(false)}
 }
 const stats=current.id==='identity'?[['Univers',universe?.label||space.universe],['Métier',profession?.label||'Non renseigné'],['Vocabulaire',linked?'Lié au catalogue':'Personnalisé']]:current.id==='time'?[['Moments liés',data.agendaError||!data.agenda?'Indisponible':String(agenda.length)],['Prochain moment',agenda.filter(a=>Date.parse(a.starts_at||'')>=Date.now()).sort((a,b)=>Date.parse(a.starts_at!)-Date.parse(b.starts_at!))[0]?.title||'Non renseigné']]:current.id==='site'?[['Brouillons de site',String(publications.filter(p=>p.kind==='site'&&p.visibility==='private').length)],['Publication','À vérifier']]:current.id==='wedding'?[['Projets liés',String(data.projects.filter(p=>p.workspace_id===space.id).length)]]:[];
 return <section aria-label="Atelier de l’espace" data-space-hero className="overflow-hidden rounded-xl border border-line bg-white">
  <div className="relative overflow-hidden bg-ink p-5 text-white sm:p-8 lg:p-10">
   {universe?.cover&&<img src={universe.cover} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"/>}<div className="relative flex flex-wrap items-center justify-between gap-3 text-xs"><span className="font-semibold tracking-widest">{space.title} · ATELIER</span><span className="text-white/75">{space.published?'Publication à vérifier':'Privé'}</span></div>
   <div className="relative mt-6 sm:mt-8">
    <div className="mb-3 h-1 w-12 rounded" style={{background:colors[current.id]}}/>
    <h2 className="break-words text-3xl font-extrabold tracking-[-0.05em] sm:text-5xl">{space.title}</h2>
    <p className="mt-3 max-w-xl text-sm text-white/75 sm:text-base">{universe?.label||space.universe}{profession?' · '+profession.label:''}</p>
    {!!stats.length&&<dl className="mt-6 grid gap-2 sm:grid-cols-3">{stats.map(([label,value])=><div key={label} className="min-w-0 rounded-md border border-white/20 p-4"><dt className="text-xs text-white/70">{label}</dt><dd className="mt-2 break-words text-lg font-semibold">{value}</dd></div>)}</dl>}
    {current.id==='identity'&&owned&&<Link to={'/apercu/'+space.slug} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-black">Aperçu privé <ArrowUpRight size={16}/></Link>}
   </div>

  </div>
  {owned&&<section aria-label="La boîte à outils" className="border-b border-line px-5 py-6 sm:px-8"><h2 className="text-2xl font-extrabold uppercase tracking-tight">La boîte à outils.</h2><div className="mt-4 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">{tools.map(t=><button type="button" key={t.id} aria-pressed={current.id===t.id} onClick={()=>select(current.id===t.id?'identity':t.id)} className="min-w-0 border-b border-r border-line p-4 text-left hover:bg-sand"><span className="block h-1 w-8" style={{background:colors[t.id]}}/><span className="mt-3 block font-bold uppercase">{t.label}</span><span className="mt-2 block text-sm text-muted">{t.description}</span></button>)}</div></section>}
  {owned&&tools.filter(t=>t.id!=='site'&&visited.includes(t.id)).map(t=><div key={t.id} hidden={current.id!==t.id}><div className="min-w-0 bg-white text-ink" data-workspace-native-tool={t.id}>{t.id==='time'?<PersonalAgenda/>:t.id==='booking'?<Booking/>:t.id==='shop'?<Shop/>:t.id==='journal'?<JournalStudio/>:t.id==='relations'?<Relations/>:t.id==='one'?<PlusStudio/>:t.id==='site'?<ProProvider><ProMiniSite workspaceMode/></ProProvider>:t.id==='wedding'?<StudioProvider><Dashboard/></StudioProvider>:null}</div></div>)}
  {owned&&tools.some(t=>t.id==='site')&&<ProProvider><ProMiniSite workspaceMode/></ProProvider>}
  {owned&&<details className="p-5 sm:p-8" open><summary className="cursor-pointer text-sm font-semibold">Informations métier et réglages</summary><ProfessionDetails space={space} refresh={refresh} requestedField={requestedField}/>{universe&&<div className="mt-4 border-t border-line pt-4"><p className="mb-2 text-xs text-muted">Vocabulaire · {linked?'Lié au catalogue':'Personnalisé'}</p><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={busy} onClick={()=>catalogAction(linked?'unlink':'link')}>{linked?'Figer les termes':'Lier au catalogue'}</Button>{linked&&<Button size="sm" variant="outline" disabled={busy} onClick={()=>catalogAction('reset')}>Hériter de tous les termes</Button>}</div></div>}</details>}
 </section>
}

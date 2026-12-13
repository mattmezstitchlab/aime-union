import {useState} from 'react';
import {Search,Plus,ArrowRight,LayoutGrid,CalendarDays,ShoppingBag,Users,BookOpen,Globe,Heart,Layers,Music2,MessageCircle,Wallet} from 'lucide-react';
import {useAccess} from './AccessPreferences';
import {useSpaces} from '../contexts/SpacesContext';
import {UNIVERSES,ENGINE_INSTRUMENTS} from '../lib/universes';
import {PROFESSIONS} from '../lib/professionRegistry';
import {WORKSHOP_TOOLS,relevantWorkshopTools,workspaceTools} from '../lib/workshopRegistry';
import {WORKSPACE_COMMAND,PULSE_OPEN} from '../lib/capsuleEvents';
import {Button,Select} from './ui';
import {normalizeSearch as normalize} from '../lib/searchRegistry';
export default function WorkspaceToolLibrary({onOpen}:{onOpen:()=>void}){
 const {activeSpace:space,data,updateSpace}=useSpaces();
 const {mode}=useAccess();
 const [query,setQuery]=useState(''),[universe,setUniverse]=useState(''),[profession,setProfession]=useState(''),[busy,setBusy]=useState(''),[notice,setNotice]=useState('');
 const selectedProfession=PROFESSIONS.find(p=>p.id===profession);
 const actualProfession=PROFESSIONS.find(p=>p.id===(space?.branding?.profession as {id?:string}|undefined)?.id);
 const owned=!!space&&!!data?.workspaces.some(s=>s.id===space.id);
 const active=space?workspaceTools(space.universe,actualProfession,space.branding):[];
 const defaults=space?relevantWorkshopTools(space.universe,actualProfession):[];
 const matching=UNIVERSES.filter(u=>(!universe||u.id===universe)&&(!selectedProfession||u.id===selectedProfession.universe));
 const related=matching.flatMap(u=>relevantWorkshopTools(u.id,selectedProfession));
 const q=normalize(query.trim());
 const visible=WORKSHOP_TOOLS.filter(t=>!['spaces','time'].includes(t.id)&&(!universe&&!profession||related.some(x=>x.id===t.id))&&normalize(t.label+' '+t.description+' '+matching.filter(u=>relevantWorkshopTools(u.id).some(x=>x.id===t.id)).map(u=>u.label).join(' ')).includes(q));
 const catalog=matching.flatMap(u=>(u.workshop||[]).map(t=>({...t,universe:u.label})));
 const grouped=Array.from(new Map(catalog.map(t=>[t.label+'|'+t.route,t])).values()).filter(t=>normalize(t.label+' '+t.universe).includes(q));
 const engine=ENGINE_INSTRUMENTS.filter(t=>normalize(t.label).includes(q));
 async function toggle(id:string,remove=false){
  if(!space||!owned||busy||id==='wedding'||id==='spaces')return;
  setBusy(id);setNotice('');
  try{const extras=Array.isArray(space.branding.toolLibrary)?space.branding.toolLibrary.filter((v):v is string=>typeof v==='string'):[];await updateSpace(space.id,{branding:{...space.branding,toolLibrary:remove?extras.filter(v=>v!==id):[...new Set([...extras,id])]}});setNotice(remove?'Outil retiré de la boîte. Données conservées.':'Outil ajouté à cet espace.');}catch(e){setNotice(e instanceof Error?e.message:'Modification impossible.')}finally{setBusy('')}
 }
 function open(id:string){window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:'tool:'+id}));onOpen()}
 return <div className="space-y-4">
 <p className="text-sm text-muted">Retrouvez vos instruments quotidiens et les outils de cet espace.</p>
 <label className="flex items-center gap-2 rounded-md border border-line p-3"><Search size={16}/><input aria-label="Rechercher un outil" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Agenda, souvenirs, budget…" className="min-w-0 flex-1 bg-transparent text-base outline-none"/></label>
 <section aria-label="Activité quotidienne"><h3 className="mb-3 text-base font-semibold">Mon activité</h3><div className="union-mega-grid">{([{id:'time',label:'Agenda',description:'Temps, occupation et rendez-vous.',Icon:CalendarDays},{id:'music',label:'Musique',description:'Lecteur et forme d’onde audio.',Icon:Music2},{id:'messages',label:'Messages',description:'Échanges de vos équipes mariage.',Icon:MessageCircle},{id:'budget',label:'Budget',description:'Dépenses et honoraires renseignés.',Icon:Wallet}] as const).filter(t=>normalize(t.label+' '+t.description).includes(q)).map(({id,label,description,Icon})=><button type="button" key={id} className="union-mega-tile" onClick={()=>{onOpen();window.dispatchEvent(new CustomEvent(PULSE_OPEN,{detail:id}))}}><span className="union-mega-icon"><Icon size={22}/></span><span className="union-mega-copy"><strong>{label}</strong><span>{description}</span></span></button>)}</div></section>
 <h3 className="text-base font-semibold">Outils de cet espace</h3>
 {!space&&<p className="text-xs text-muted">Créez un espace pour activer des instruments.</p>}
 
 <details className="text-sm"><summary className="min-h-11 cursor-pointer py-2 font-semibold">Filtres · Univers et métiers</summary><div className="mt-2 grid gap-2"><Select aria-label="Univers" value={universe} onChange={e=>{setUniverse(e.target.value);setProfession('')}}><option value="">Tous les univers</option>{UNIVERSES.map(u=><option key={u.id} value={u.id}>{u.label}</option>)}</Select><Select aria-label="Métier" value={profession} onChange={e=>setProfession(e.target.value)}><option value="">Tous les métiers</option>{PROFESSIONS.filter(p=>!universe||p.universe===universe).map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</Select></div></details>
 {notice&&<p role="status" className="text-xs">{notice}</p>}
 {!visible.length&&q&&<p role="status" className="py-3 text-sm text-muted">Aucun outil correspondant.</p>}
 <div className="union-mega-grid">{[...visible].sort((a,b)=>Number(active.some(x=>x.id===b.id))-Number(active.some(x=>x.id===a.id))).map(t=>{const added=active.some(x=>x.id===t.id);const base=t.id==='memoria'||defaults.some(x=>x.id===t.id);const Icon=({site:Globe,time:CalendarDays,booking:CalendarDays,shop:ShoppingBag,relations:Users,journal:BookOpen,memoria:BookOpen,wedding:Heart,one:Layers} as Record<string,typeof LayoutGrid>)[t.id]||LayoutGrid;return <div key={t.id} className="union-mega-tile"><span className="union-mega-icon"><Icon size={22}/></span><div className="union-mega-copy"><strong>{t.label}</strong><span>{t.description}</span></div><div className="flex flex-wrap items-center gap-2">{added?<><Button size="md" variant="outline" aria-label={'Ouvrir '+t.label} onClick={()=>open(t.id)} icon={<ArrowRight size={13}/>}>Ouvrir</Button>{!base&&<button className="min-h-11 text-sm underline" disabled={!!busy||!owned} onClick={()=>void toggle(t.id,true)}>Retirer</button>}</>:t.id==='wedding'?<span className="text-[10px] text-muted">Mariage</span>:<Button size="md" variant="outline" disabled={!!busy||!owned} loading={busy===t.id} onClick={()=>void toggle(t.id)} icon={<Plus size={13}/>}>Ajouter</Button>}</div></div>})}</div>
 <details className="border-t border-line pt-3" open={q?true:undefined}><summary className="cursor-pointer text-sm font-bold">Catalogue des univers · {grouped.length} entrées</summary><p className="mt-2 text-xs text-muted">Vues métier déclarées dans le catalogue. Leur activation indépendante dans cet espace reste à valider.</p><div className="mt-2 divide-y divide-line">{grouped.map(t=><div key={t.label+'|'+t.route} className="py-2"><p className="text-sm font-semibold">{t.label}</p><p className="text-xs text-muted">{t.universe} · Référencé</p></div>)}</div></details>
 <details className="border-t border-line pt-3" open={mode==='expert'?true:undefined}><summary className="cursor-pointer text-sm font-bold">Moteurs communs · {engine.length}</summary>{engine.map(t=><p key={t.id} className="border-b border-line py-2 text-sm">{t.label}</p>)}</details>
 </div>
}

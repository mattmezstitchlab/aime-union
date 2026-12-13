import {useState} from 'react';
import {Search,Plus,Check,ArrowRight} from 'lucide-react';
import {useSpaces} from '../contexts/SpacesContext';
import {UNIVERSES,ENGINE_INSTRUMENTS} from '../lib/universes';
import {PROFESSIONS} from '../lib/professionRegistry';
import {WORKSHOP_TOOLS,relevantWorkshopTools,workspaceTools} from '../lib/workshopRegistry';
import {WORKSPACE_COMMAND} from '../lib/capsuleEvents';
import {Button,Select} from './ui';
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function WorkspaceToolLibrary({onOpen}:{onOpen:()=>void}){
 const {activeSpace:space,data,updateSpace}=useSpaces();
 const [query,setQuery]=useState(''),[universe,setUniverse]=useState(''),[profession,setProfession]=useState(''),[busy,setBusy]=useState(''),[notice,setNotice]=useState('');
 const selectedProfession=PROFESSIONS.find(p=>p.id===profession);
 const actualProfession=PROFESSIONS.find(p=>p.id===(space?.branding?.profession as {id?:string}|undefined)?.id);
 const owned=!!space&&!!data?.workspaces.some(s=>s.id===space.id);
 const active=space?workspaceTools(space.universe,actualProfession,space.branding):[];
 const defaults=space?relevantWorkshopTools(space.universe,actualProfession):[];
 const matching=UNIVERSES.filter(u=>(!universe||u.id===universe)&&(!selectedProfession||u.id===selectedProfession.universe));
 const related=matching.flatMap(u=>relevantWorkshopTools(u.id,selectedProfession));
 const q=normalize(query.trim());
 const visible=WORKSHOP_TOOLS.filter(t=>t.id!=='spaces'&&(!universe&&!profession||related.some(x=>x.id===t.id))&&normalize(t.label+' '+t.description+' '+matching.filter(u=>relevantWorkshopTools(u.id).some(x=>x.id===t.id)).map(u=>u.label).join(' ')).includes(q));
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
 <p className="text-sm text-muted">{space?'Personnaliser la boîte à outils de '+space.title:'Créez un espace pour activer des instruments.'}</p>
 <label className="flex items-center gap-2 rounded-md border border-line p-3"><Search size={16}/><input aria-label="Rechercher un outil" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Agenda, budget, plan de table…" className="min-w-0 flex-1 bg-transparent text-sm outline-none"/></label>
 <div className="grid gap-2"><Select aria-label="Univers" value={universe} onChange={e=>{setUniverse(e.target.value);setProfession('')}}><option value="">Tous les univers</option>{UNIVERSES.map(u=><option key={u.id} value={u.id}>{u.label}</option>)}</Select><Select aria-label="Métier" value={profession} onChange={e=>setProfession(e.target.value)}><option value="">Tous les métiers</option>{PROFESSIONS.filter(p=>!universe||p.universe===universe).map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</Select></div>
 {notice&&<p role="status" className="text-xs">{notice}</p>}
 <h3 className="text-sm font-bold">Instruments intégrés</h3>
 <div className="grid gap-2">{visible.map(t=>{const added=active.some(x=>x.id===t.id);const base=defaults.some(x=>x.id===t.id);return <article key={t.id} className="rounded-md border border-line p-3"><div className="flex items-center justify-between gap-2"><p className="font-bold text-sm">{t.label}</p>{added&&<Check size={16}/>}</div><p className="mt-1 text-xs text-muted">{t.description}</p><div className="mt-2 flex flex-wrap gap-2">{added?<><Button size="sm" variant="outline" onClick={()=>open(t.id)} icon={<ArrowRight size={13}/>}>Ouvrir ici</Button>{!base&&<Button size="sm" variant="outline" disabled={!!busy||!owned} onClick={()=>void toggle(t.id,true)}>Retirer</Button>}</>:t.id==='wedding'?<p className="text-xs text-muted">Réservé au contexte mariage · intégration dédiée à valider.</p>:<Button size="sm" disabled={!!busy||!owned} loading={busy===t.id} onClick={()=>void toggle(t.id)} icon={<Plus size={13}/>}>Ajouter à mon espace</Button>}</div></article>})}</div>
 <details className="border-t border-line pt-3" open={q?true:undefined}><summary className="cursor-pointer text-sm font-bold">Catalogue des univers · {grouped.length} entrées</summary><p className="mt-2 text-xs text-muted">Vues métier déclarées dans le catalogue. Leur activation indépendante dans cet espace reste à valider.</p><div className="mt-2 divide-y divide-line">{grouped.map(t=><div key={t.label+'|'+t.route} className="py-2"><p className="text-sm font-semibold">{t.label}</p><p className="text-xs text-muted">{t.universe} · Référencé</p></div>)}</div></details>
 <details className="border-t border-line pt-3"><summary className="cursor-pointer text-sm font-bold">Moteurs communs · {engine.length}</summary>{engine.map(t=><p key={t.id} className="border-b border-line py-2 text-sm">{t.label}</p>)}</details>
 </div>
}

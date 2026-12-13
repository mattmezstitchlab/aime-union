import {useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {Plus,X,ArrowUpRight} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {apiGet} from '../lib/api';
import type {SpacesPayload} from '../contexts/SpacesContext';
import {safeSpace,isAccountPath} from '../lib/navigation';
import OrbitActions from './OrbitActions';
import AccessPreferences from './AccessPreferences';
import WorkMemory,{useWorkMemory} from './WorkMemory';
import NexusIntent from './NexusIntent';
import CapsuleLive from './CapsuleLive';
import QuickResource from './QuickResource';
import QuickAgenda from './QuickAgenda';
import QuickOffer from './QuickOffer';
import {SOUTH_OPEN,NORTH_OPEN,DATA_CHANGED,FOCUS_START,STACK_OPEN,PULSE_OPEN} from '../lib/capsuleEvents';
type Mode='AI'|'create'|'ME';
export default function SouthCapsule(){
 const {user}=useAuth();const location=useLocation();const memory=useWorkMemory();const [mode,setMode]=useState<Mode|null>(null),[data,setData]=useState<SpacesPayload|null>(null),[state,setState]=useState('idle'),[revision,setRevision]=useState(0),[busy,setBusy]=useState(false),[issue,setIssue]=useState(''),[notice,setNotice]=useState(''),[formOpen,setFormOpen]=useState(false),[offerOpen,setOfferOpen]=useState(false),[resourceOpen,setResourceOpen]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 const active=data?.workspaces.find(s=>String(s.id)===safeSpace(new URLSearchParams(location.search).get('space')))||data?.workspaces.find(s=>String(s.id)===safeSpace(localStorage.getItem('union.active-space')))||data?.workspaces[0];
 function open(next:Mode){if(busy)return;window.dispatchEvent(new Event(SOUTH_OPEN));setMode(mode===next?null:next);setIssue('');setNotice('');setFormOpen(false);setOfferOpen(false);setResourceOpen(false);}
 useEffect(()=>{setMode(null);setFormOpen(false);setOfferOpen(false);setResourceOpen(false)},[location.pathname,location.search]);
 useEffect(()=>{const close=()=>{if(!busy)setMode(null)};window.addEventListener(NORTH_OPEN,close);return()=>window.removeEventListener(NORTH_OPEN,close)},[busy]);
 useEffect(()=>{if(!mode)return;const esc=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!busy)setMode(null)};const outside=(e:PointerEvent)=>{if(!busy&&!root.current?.contains(e.target as Node))setMode(null)};document.addEventListener('keydown',esc);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',esc);document.removeEventListener('pointerdown',outside)}},[mode,busy]);
 useEffect(()=>{if(!mode||!user)return;let live=true;setState('loading');setData(null);apiGet<SpacesPayload>('/api/universe').then(d=>{if(live){setData(d);setState('ready')}}).catch(()=>{if(live)setState('error')});return()=>{live=false}},[!!mode,user?.id,revision]);

 if(!user||window.self!==window.top||!isAccountPath(location.pathname))return null;
 const href=(path:string)=>active?path+'?space='+active.id:path;
 const shortcuts=[['Mini-site',href('/pro/mini-site')],['Article','/journal-studio'],['Espace','/espaces'],['Relation',href('/relations')]];
 return <div ref={root} data-union-chrome className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] right-3 z-[44] w-[min(94vw,420px)] pointer-events-none print:hidden">
 {mode&&<section aria-label="Capsule SOUTH" className="pointer-events-auto mb-2 max-h-[min(72dvh,620px)] overflow-y-auto rounded-3xl border border-line bg-white p-4 shadow-xl"><div className="flex items-center justify-between"><p className="text-sm font-bold">{mode==='AI'?'Intelligence contextuelle':mode==='create'?'Créer':'Mon identité'}</p><button disabled={busy} onClick={()=>setMode(null)} aria-label="Fermer SOUTH" className="rounded-full p-2 hover:bg-sand"><X size={18}/></button></div>
 {state==='loading'&&<p role="status" className="text-xs text-muted">Chargement…</p>}{state==='error'&&<p role="alert" className="text-xs text-muted">Données indisponibles.</p>}
 {mode==='AI'&&<><NexusIntent/><CapsuleLive data={data} state={state} refresh={()=>setRevision(n=>n+1)}/></>}
 {mode==='ME'&&<><p className="mt-3 text-lg font-bold">{data?.identity?.display_name||'Mon compte'}</p>{data?.identity?.headline&&<p className="text-xs text-muted">{data.identity.headline}</p>}{active&&<p className="mt-2 rounded-lg bg-sand p-3 text-sm">Espace actif : {active.title}</p>}{data&&data.workspaces.length>1&&<div className="mt-3"><p className="text-xs font-bold">Changer d’espace</p>{data.workspaces.filter(s=>s.id!==active?.id).map(s=><Link key={s.id} to={'/espaces?space='+s.id} className="mt-1 block rounded-lg border border-line p-2 text-xs">{s.title}</Link>)}</div>}<div className="mt-3 grid grid-cols-2 gap-2">{[['Mes espaces','/espaces'],['Mon agenda','/agenda-personnel'],['Mes relations','/relations'],['Réglages professionnels','/pro/reglages']].map(([label,to])=><Link key={to} to={to} className="rounded-lg border border-line p-3 text-xs font-bold">{label}</Link>)}</div><section className="mt-4 border-t border-line pt-3"><p className="text-xs font-bold">Consulter sans quitter ma page</p><div className="mt-2 grid grid-cols-3 gap-1">{([['agenda','Agenda'],['offers','Prestations'],['resources','Ressources']] as const).map(([id,label])=><button type="button" key={id} onClick={()=>{setMode(null);window.dispatchEvent(new CustomEvent(STACK_OPEN,{detail:id}))}} className="rounded-lg border border-line p-2 text-xs font-bold">{label}</button>)}</div></section><WorkMemory {...memory}/><AccessPreferences/><button type="button" className="mt-3 w-full rounded-lg border border-line p-3 text-xs font-bold" onClick={()=>{setMode(null);window.dispatchEvent(new Event(FOCUS_START))}}>Mode concentration</button></>}
 {mode==='create'&&<><OrbitActions disabled={a=>busy||((a==='agenda'||a==='offer'||a==='resource')&&(state!=='ready'||(a==='agenda'?!!data?.agendaError:!data?.workspaces.length)))} onAction={a=>{setIssue('');setNotice('');setFormOpen(a==='agenda');setOfferOpen(a==='offer');setResourceOpen(a==='resource');if(a==='budget'||a==='messages'){setMode(null);window.dispatchEvent(new CustomEvent(PULSE_OPEN,{detail:a}))}}}/>{formOpen&&data&&<QuickAgenda spaces={data.workspaces} active={active} onBusy={setBusy} onSaved={()=>{setFormOpen(false);setNotice('Rendez-vous privé enregistré.');setRevision(n=>n+1)}}/>}{issue&&<p role="alert" className="mt-2 text-xs">{issue}</p>}{notice&&<p role="status" className="mt-2 text-xs">{notice}</p>}{offerOpen&&data&&<QuickOffer spaces={data.workspaces} active={active} onBusy={setBusy} onSaved={()=>{setOfferOpen(false);setResourceOpen(false);setNotice('Prestation privée enregistrée.');setRevision(n=>n+1)}}/>}{resourceOpen&&data&&<QuickResource spaces={data.workspaces} active={active} onBusy={setBusy} onSaved={()=>{setResourceOpen(false);setNotice('Ressource privée enregistrée.');setRevision(n=>n+1)}}/>}<p className="mt-4 text-xs text-muted">Autres instruments de création</p><div className="mt-2 grid grid-cols-2 gap-2">{shortcuts.map(([label,to])=><Link key={label} to={to} className="flex items-center justify-between gap-1 rounded-lg border border-line p-3 text-xs font-bold">{label}<ArrowUpRight size={12}/></Link>)}</div></>}
 </section>}
 <div className="pointer-events-auto ml-auto flex w-fit items-center gap-1 rounded-full bg-ink p-1.5 text-white shadow-lg">{([{id:'AI',label:'AI'},{id:'create',label:'Créer'},{id:'ME',label:'ME'}] as const).map(m=><button key={m.id} type="button" aria-label={m.label} aria-expanded={mode===m.id} onClick={()=>open(m.id)} className={'flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-3 text-sm font-bold '+(mode===m.id?'bg-white text-ink':'hover:bg-white/10')}>{m.id==='create'?(mode==='create'?<X size={18}/>:<Plus size={18}/>):m.label}</button>)}</div></div>
}

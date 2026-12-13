import {useEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {Plus,X} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {apiGet} from '../lib/api';
import type {SpacesPayload} from '../contexts/SpacesContext';
import NexusIntent from './NexusIntent';
import CapsuleLive from './CapsuleLive';
import {SOUTH_OPEN,NORTH_OPEN,WORKSPACE_COMMAND} from '../lib/capsuleEvents';

export default function SouthCapsule(){
 const {user}=useAuth();const location=useLocation();const [open,setOpen]=useState(false),[data,setData]=useState<SpacesPayload|null>(null),[state,setState]=useState('idle'),[revision,setRevision]=useState(0);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{setOpen(false)},[location.pathname,location.search]);
 useEffect(()=>{const close=()=>setOpen(false);window.addEventListener(NORTH_OPEN,close);return()=>window.removeEventListener(NORTH_OPEN,close)},[]);
 useEffect(()=>{if(!open)return;const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('keydown',esc);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',esc);document.removeEventListener('pointerdown',outside)}},[open]);
 useEffect(()=>{if(!open||!user)return;let live=true;setState('loading');setData(null);apiGet<SpacesPayload>('/api/universe').then(d=>{if(live){setData(d);setState('ready')}}).catch(()=>{if(live)setState('error')});return()=>{live=false}},[open,user?.id,revision]);
 if(!user||window.self!==window.top||location.pathname!=='/espaces')return null;
 function command(mode:'edit'|'me'){setOpen(false);window.dispatchEvent(new Event(SOUTH_OPEN));window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:mode}));}
 return <div ref={root} data-union-chrome className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] right-3 z-[44] w-[min(94vw,420px)] pointer-events-none print:hidden">
 {open&&<section aria-label="Assistance contextuelle" className="pointer-events-auto mb-2 max-h-[min(72dvh,620px)] overflow-y-auto rounded-3xl border border-line bg-white p-4 shadow-xl"><div className="flex items-center justify-between"><p className="text-sm font-bold">AI · Assistance contextuelle</p><button onClick={()=>setOpen(false)} aria-label="Fermer AI" className="p-2"><X size={18}/></button></div><NexusIntent/><CapsuleLive data={data} state={state} refresh={()=>setRevision(n=>n+1)}/></section>}
 <div className="pointer-events-auto ml-auto flex w-fit items-center gap-1 rounded-full bg-ink p-1.5 text-white shadow-lg"><button type="button" aria-expanded={open} onClick={()=>{window.dispatchEvent(new Event(SOUTH_OPEN));setOpen(v=>!v)}} className="h-11 rounded-full px-4 font-bold hover:bg-white/10">AI</button><button type="button" aria-label="Éditer mon site" onClick={()=>command('edit')} className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink"><Plus size={22}/></button><button type="button" aria-label="Mes informations" onClick={()=>command('me')} className="h-11 rounded-full px-4 font-bold hover:bg-white/10">ME</button></div></div>
}

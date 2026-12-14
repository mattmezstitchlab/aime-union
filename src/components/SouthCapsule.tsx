import {useEffect,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {Plus,LayoutGrid,UserRound} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {SOUTH_OPEN,WORKSPACE_COMMAND,WORKSPACE_PANEL_STATE} from '../lib/capsuleEvents';
export default function SouthCapsule(){
 const {user}=useAuth();const location=useLocation();const [active,setActive]=useState<string|null>(null);
 useEffect(()=>{const sync=(e:Event)=>setActive((e as CustomEvent<string|null>).detail);window.addEventListener(WORKSPACE_PANEL_STATE,sync);return()=>window.removeEventListener(WORKSPACE_PANEL_STATE,sync)},[]);
 useEffect(()=>setActive(null),[location.pathname,location.search]);
 if(!user||window.self!==window.top||location.pathname!=='/espaces')return null;
 function command(mode:'ai'|'create'|'me'){window.dispatchEvent(new Event(SOUTH_OPEN));window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:mode}));}
 return <div data-union-chrome className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] right-3 z-[46] pointer-events-none print:hidden"><nav aria-label="Commandes de mon espace" className="pointer-events-auto flex w-fit items-center gap-1 rounded-full bg-ink p-1.5 text-white shadow-lg">{([{id:'ai',label:'Outils',aria:'Bibliothèque des outils',Icon:LayoutGrid},{id:'create',label:'Créer',aria:'Créer ou modifier',Icon:Plus},{id:'me',label:'Moi',aria:'Mes informations',Icon:UserRound}] as const).map(({id,label,aria,Icon})=><button key={id} type="button" aria-label={aria} aria-expanded={active===id} aria-controls={active===id?'union-workspace-panel':undefined} onClick={()=>command(id)} className={'flex min-h-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-white '+(active===id?'bg-white text-ink':'hover:bg-white/10')}><Icon size={18} aria-hidden="true"/><span>{label}</span></button>)}</nav></div>
}

import {useLocation} from 'react-router-dom';
import {Plus} from 'lucide-react';
import {useAccess} from './AccessPreferences';
import {useAuth} from '../contexts/AuthContext';
import {SOUTH_OPEN,WORKSPACE_COMMAND} from '../lib/capsuleEvents';
export default function SouthCapsule(){
 const {user}=useAuth();const location=useLocation();const {mode}=useAccess();
 if(!user||window.self!==window.top||location.pathname!=='/espaces')return null;
 function command(mode:'ai'|'create'|'me'){window.dispatchEvent(new Event(SOUTH_OPEN));window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:mode}));}
 return <div data-union-chrome className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] right-3 z-[46] pointer-events-none print:hidden"><div className="pointer-events-auto flex w-fit items-center gap-1 rounded-full bg-ink p-1.5 text-white shadow-lg"><button type="button" aria-label="Bibliothèque des outils" onClick={()=>command('ai')} className="h-11 rounded-full px-4 font-bold hover:bg-white/10">{mode==='essential'?'Outils':'AI'}</button><button type="button" aria-label="Créer ou modifier" onClick={()=>command('create')} className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink"><Plus size={22}/></button><button type="button" aria-label="Mes informations" onClick={()=>command('me')} className="h-11 rounded-full px-4 font-bold hover:bg-white/10">{mode==='essential'?'Moi':'ME'}</button></div></div>
}

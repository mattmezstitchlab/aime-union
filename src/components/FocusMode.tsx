import {useEffect,useState} from 'react';import {useLocation} from 'react-router-dom';import {useAuth} from '../contexts/AuthContext';import {isAccountPath} from '../lib/navigation';import {FOCUS_START} from '../lib/capsuleEvents';
export default function FocusMode(){const {user}=useAuth();const loc=useLocation();const [focused,setFocused]=useState(false);
 useEffect(()=>{const start=()=>setFocused(true);window.addEventListener(FOCUS_START,start);return()=>window.removeEventListener(FOCUS_START,start)},[]);
 useEffect(()=>setFocused(false),[loc.pathname,loc.search,user?.id]);
 useEffect(()=>{if(!focused)return;document.documentElement.classList.add('union-focus');const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setFocused(false)};document.addEventListener('keydown',esc);return()=>{document.documentElement.classList.remove('union-focus');document.removeEventListener('keydown',esc)}},[focused]);
 if(!focused||!user||!isAccountPath(loc.pathname))return null;
 return <><style>{'.union-focus [data-union-chrome]{display:none!important}'}</style><button type="button" className="fixed bottom-3 right-3 z-[46] rounded-full border border-line bg-white px-4 py-3 text-xs font-bold shadow-sm print:hidden" onClick={()=>setFocused(false)}>Quitter le mode concentration · Échap</button></>;
}

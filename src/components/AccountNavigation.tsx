import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ArrowLeft,ArrowUpRight,CalendarDays,CalendarCheck,LayoutGrid,Menu,ShoppingBag,Activity,X,Search,House,Briefcase} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {backTarget,contextualRoute,isAccountPath,safeSpace} from '../lib/navigation';
const links=[{path:'/',label:'Accueil',icon:House},{path:'/espaces',label:'Mes espaces',icon:LayoutGrid},{path:'/agenda-personnel',label:'Agenda personnel',icon:CalendarDays},{path:'/booking',label:'Booking',icon:CalendarCheck},{path:'/relations',label:'Mes relations',icon:Briefcase},{path:'/shop',label:'Shop',icon:ShoppingBag},{path:'/pro',label:'Atelier professionnel',icon:Briefcase},{path:'/studio',label:'Atelier mariage',icon:CalendarDays},{path:'/journal-studio',label:'Studio Journal',icon:Briefcase},{path:'/control',label:'État du système',icon:Activity}];
function Capsule(){
 const location=useLocation(),navigate=useNavigate();
 const [open,setOpen]=useState(false),[search,setSearch]=useState('');
 const root=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null),field=useRef<HTMLInputElement>(null);
 let stored:string|null=null;try{stored=safeSpace(window.localStorage.getItem('union.active-space'))}catch{/* stockage indisponible */}
 const space=safeSpace(new URLSearchParams(location.search).get('space'))||stored;
 function close(){setOpen(false);setSearch('');toggle.current?.focus()}
 useEffect(()=>{
  if(!open)return;
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);setSearch('');toggle.current?.focus()}};
  const outside=(event:PointerEvent)=>{if(root.current&&!root.current.contains(event.target as Node)){setOpen(false);setSearch('')}};
  document.addEventListener('keydown',escape);document.addEventListener('pointerdown',outside);
  return()=>{document.removeEventListener('keydown',escape);document.removeEventListener('pointerdown',outside)};
 },[open]);
 const shown=links.filter(l=>l.label.toLocaleLowerCase('fr').includes(search.trim().toLocaleLowerCase('fr')));
 return <div ref={root} className="relative mx-auto w-full max-w-[740px]">
  <nav aria-label="Navigation UNION" className="flex h-[56px] items-center gap-2 rounded-full bg-[#151515] p-1.5 text-white shadow-sm ring-1 ring-black/10">
   <button type="button" aria-label="Revenir à la page précédente" onClick={()=>backTarget(window.history.state?.idx)==='history'?navigate(-1):navigate('/espaces')} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><ArrowLeft size={19}/></button>
   <Link to="/espaces" className="min-w-0 flex-1 truncate px-1 text-[1.05rem] font-extrabold tracking-tight sm:px-2">UNION.</Link>
   <button type="button" aria-label="Rechercher une page" onClick={()=>{setOpen(true);requestAnimationFrame(()=>field.current?.focus())}} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10"><Search size={18}/></button>
   <Link to="/plus" className="hidden h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black sm:flex">Studio ONE <ArrowUpRight size={15}/></Link>
   <button ref={toggle} type="button" aria-expanded={open} aria-controls="union-capsule-menu" onClick={()=>open?close():setOpen(true)} className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/20 px-3 text-sm font-semibold hover:bg-white/10 sm:px-4">{open?<X size={18}/>:<Menu size={18}/>}<span>{open?'Fermer':'Menu'}</span></button>
  </nav>
  {open&&<div id="union-capsule-menu" className="absolute inset-x-0 top-[64px] max-h-[calc(100dvh-92px)] overflow-y-auto rounded-3xl border border-line bg-white p-4 text-ink shadow-xl sm:p-6">
   <label className="flex items-center gap-3 border-b border-line pb-3"><Search size={18}/><input ref={field} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une page…" aria-label="Filtrer les pages" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"/></label>
   <p className="mt-4 index-tag">Navigation</p><div className="mt-2 grid gap-1 sm:grid-cols-2">{shown.map(l=><Link key={l.path} to={contextualRoute(l.path,space)} aria-current={location.pathname===l.path?'page':undefined} onClick={()=>setOpen(false)} className={'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-sand '+(location.pathname===l.path?'bg-sand':'')}><l.icon size={18}/>{l.label}<ArrowUpRight size={13} className="ml-auto"/></Link>)}</div>
   {!shown.length&&<p className="py-4 text-sm text-muted">Aucune page trouvée.</p>}
   <Link to="/plus" onClick={()=>setOpen(false)} className="mt-3 block rounded-xl border border-line px-3 py-3 text-sm font-semibold sm:hidden">Studio ONE</Link>
  </div>}
 </div>
}
export default function AccountNavigation(){
 const {user}=useAuth();const location=useLocation();
 if(!user||!isAccountPath(location.pathname)||window.self!==window.top)return null;
 return <div className="sticky top-0 z-[45] h-[76px] bg-white/95 px-3 py-2.5 backdrop-blur-md print:hidden"><Capsule key={location.key}/></div>
}

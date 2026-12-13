import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ArrowLeft,ArrowUpRight,CalendarDays,CalendarCheck,LayoutGrid,Menu,ShoppingBag,Activity,X,Search,House,Briefcase,LogOut} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {apiGet} from '../lib/api';
import {UNIVERSES} from '../lib/universes';
import {PROFESSIONS} from '../lib/professionRegistry';
import {catalogSearch,ownedSpaceSearch,rankSearch,type SearchItem,type SearchSpace} from '../lib/searchRegistry';
import {backTarget,contextualRoute,safeSpace} from '../lib/navigation';
const links=[{path:'/',label:'Accueil',icon:House},{path:'/espaces',label:'Mes espaces',icon:LayoutGrid},{path:'/agenda-personnel',label:'Agenda personnel',icon:CalendarDays},{path:'/booking',label:'Booking',icon:CalendarCheck},{path:'/relations',label:'Mes relations',icon:Briefcase},{path:'/shop',label:'Shop',icon:ShoppingBag},{path:'/pro',label:'Atelier professionnel',icon:Briefcase},{path:'/studio',label:'Atelier mariage',icon:CalendarDays},{path:'/journal-studio',label:'Studio Journal',icon:Briefcase},{path:'/design-system',label:'Design System',icon:LayoutGrid},{path:'/control',label:'État du système',icon:Activity}];
const aliases:Record<string,string[]>={'/agenda-personnel':['calendrier','planning','temps','échéances'],'/booking':['réservation','rendez-vous','prestation','devis','demande'],'/shop':['boutique','vente','location','prêt','ressource','stock'],'/relations':['client','collaboration','partage','projet'],'/journal-studio':['article','magazine','blog','éditorial'],'/pro':['activité','atelier','missions'],'/studio':['mariés','invités','jour j'],'/design-system':['charte','typographie','couleurs','composants','tokens'],'/control':['audit','sécurité','moteurs'],'/espaces':['identité','compte','activité']};
const instruments:SearchItem[]=[...links.map(l=>({id:'page:'+l.path,group:'instrument' as const,label:l.label,detail:'Instrument UNION',path:l.path,keywords:aliases[l.path]||[]})),{id:'page:/plus',group:'instrument',label:'Studio ONE',detail:'Création et personnalisation',path:'/plus',keywords:['éditeur','design','atelier']},{id:'page:/pro/mini-site',group:'instrument',label:'Ma vitrine',detail:'Éditeur professionnel',path:'/pro/mini-site',keywords:['site','publication','mini-site','portfolio']},{id:'page:/metiers',group:'instrument',label:'Tous les métiers',detail:'Catalogue public',path:'/metiers',keywords:['profession','activité']}];
const catalog=catalogSearch(UNIVERSES,PROFESSIONS);
const groups=[{id:'instrument',label:'Instruments'},{id:'space',label:'Mes espaces'},{id:'universe',label:'Univers'},{id:'profession',label:'Métiers'}] as const;
function Capsule(){
 const location=useLocation(),navigate=useNavigate();
 const {user,signOut}=useAuth();const [signingOut,setSigningOut]=useState(false),[signOutError,setSignOutError]=useState('');
 async function leave(){if(signingOut)return;setSigningOut(true);setSignOutError('');try{await signOut();navigate('/connexion',{replace:true})}catch{setSignOutError('Déconnexion impossible. Réessayez.');setSigningOut(false)}}
 const [open,setOpen]=useState(false),[search,setSearch]=useState('');
 const [tab,setTab]=useState<'universe'|'profession'|'instrument'>('universe');const [family,setFamily]=useState('');
 const [owned,setOwned]=useState<SearchSpace[]>([]),[privateState,setPrivateState]=useState<'idle'|'loading'|'ready'|'error'>('idle');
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
 useEffect(()=>{
  if(!open||!user)return;
  let live=true;setOwned([]);setPrivateState('loading');
  apiGet<{workspaces:SearchSpace[]}>('/api/universe').then(r=>{if(live){setOwned(Array.isArray(r.workspaces)?r.workspaces:[]);setPrivateState('ready')}}).catch(()=>{if(live)setPrivateState('error')});
  return()=>{live=false};
 },[open,user?.id]);
 const searching=!!search.trim();
 const items=[...(user?instruments:[]),...ownedSpaceSearch(owned,UNIVERSES),...catalog];
 const results=groups.map(g=>({...g,items:searching?rankSearch(items.filter(i=>i.group===g.id),search,6):[]}));
 const count=results.reduce((n,g)=>n+g.items.length,0);
 const route=(item:SearchItem)=>contextualRoute(item.path,space);
 function choose(item:SearchItem){setOpen(false);setSearch('');navigate(route(item))}

 return <div ref={root} className="relative mx-auto w-full max-w-[740px]">
  <nav aria-label="Navigation UNION" className="flex h-[56px] items-center gap-2 union-capsule rounded-[var(--union-radius-capsule)] bg-[var(--union-capsule-bg)] p-1.5 text-white shadow-sm ring-1 ring-black/10">
   <button type="button" aria-label="Revenir à la page précédente" onClick={()=>backTarget(window.history.state?.idx)==='history'?navigate(-1):navigate(user?'/espaces':'/')} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><ArrowLeft size={19}/></button>
   <Link to="/" className="min-w-0 flex-1 truncate px-1 text-[1.05rem] font-extrabold tracking-tight sm:px-2">UNION.</Link>
   <button type="button" aria-label="Rechercher dans UNION" aria-expanded={open} aria-controls="union-capsule-menu" onClick={()=>{setOpen(true);requestAnimationFrame(()=>field.current?.focus())}} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10"><Search size={18}/></button>
   <Link to={user?"/plus":"/connexion"} className="hidden h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black sm:flex">{user?"Studio ONE":"Connexion"} <ArrowUpRight size={15}/></Link>
   <button ref={toggle} type="button" aria-expanded={open} aria-controls="union-capsule-menu" onClick={()=>{if(open)close();else{setOpen(true);requestAnimationFrame(()=>field.current?.focus())}}} className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/20 px-3 text-sm font-semibold hover:bg-white/10 sm:px-4">{open?<X size={18}/>:<Menu size={18}/>}<span>{open?'Fermer':'Menu'}</span></button>
  </nav>
  {open&&<div id="union-capsule-menu" className="absolute inset-x-0 top-[64px] max-h-[calc(100dvh-92px)] overflow-y-auto rounded-3xl border border-line bg-white p-4 text-ink shadow-xl sm:p-6">
   <label className="flex items-center gap-3 border-b border-line pb-3"><Search size={18}/><input ref={field} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Un métier, un outil, un espace…" aria-label="Rechercher dans UNION" onKeyDown={e=>{if(e.key==='Enter'&&searching){const first=results.flatMap(g=>g.items)[0];if(first){e.preventDefault();choose(first)}}}} className="min-w-0 flex-1 bg-transparent py-2 text-sm focus-visible:outline focus-visible:outline-2"/></label>
   {!searching&&<div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-sand p-1">{([{id:"universe",label:"Univers"},{id:"profession",label:"Métiers"},{id:"instrument",label:"Atelier"}] as const).map(t=><button key={t.id} type="button" aria-pressed={tab===t.id} onClick={()=>setTab(t.id)} className={"rounded-lg px-2 py-3 text-xs font-bold "+(tab===t.id?"bg-ink text-white":"hover:bg-white")}>{t.label}</button>)}</div>}
   {searching?<div aria-label="Résultats de recherche">
    <p role="status" aria-live="polite" className="mt-4 text-xs text-muted">{count} résultat(s) affiché(s){privateState==='loading'?' · Recherche des espaces…':privateState==='error'?' · Espaces personnels indisponibles':''}</p>
    {results.map(g=>g.items.length>0&&<section key={g.id} className="mt-4"><p className="index-tag">{g.label}</p><div className="mt-1 grid gap-1 sm:grid-cols-2">{g.items.map(item=><Link key={item.id} to={route(item)} onClick={()=>{setOpen(false);setSearch('')}} className="flex min-w-0 items-center gap-2 rounded-xl px-3 py-3 hover:bg-sand focus-visible:outline focus-visible:outline-2"><div className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{item.label}</span><span className="block truncate text-xs text-muted">{item.detail}</span></div><ArrowUpRight size={14} className="shrink-0"/></Link>)}</div></section>)}
    {!count&&privateState!=='loading'&&<p className="py-5 text-sm text-muted">Aucun résultat. Essayez « devis », « saxophone » ou « location ».</p>}
   </div>:<>
    {tab==="universe"&&<section className="mt-4"><Link to="/univers" onClick={close} className="text-sm font-bold underline">Tous les univers</Link><div className="mt-2 grid grid-cols-2 gap-1">{UNIVERSES.map(u=><Link key={u.id} to={u.id==="mariage"?"/mariage":"/univers/"+u.id} onClick={close} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-sand">{u.label}</Link>)}</div></section>}
    {tab==="profession"&&<section className="mt-4"><Link to="/metiers" onClick={close} className="text-sm font-bold underline">Tous les métiers</Link><select aria-label="Famille de métiers" value={family} onChange={e=>setFamily(e.target.value)} className="mt-3 w-full rounded-lg border border-line p-2 text-sm"><option value="">Toutes les familles</option>{[...new Set(PROFESSIONS.map(p=>p.family))].map(f=><option key={f}>{f}</option>)}</select><div className="mt-2 grid grid-cols-2 gap-1">{PROFESSIONS.filter(p=>!family||p.family===family).map(p=><Link key={p.id} to={"/metiers/"+p.id} onClick={close} className="rounded-lg px-3 py-2 text-sm hover:bg-sand">{p.label}</Link>)}</div></section>}
    {tab==="instrument"&&<>{owned.length>0&&<section className="mt-4"><p className="index-tag">Mes espaces</p><div className="mt-2 grid gap-1 sm:grid-cols-2">{ownedSpaceSearch(owned,UNIVERSES).map(item=><Link key={item.id} to={item.path} onClick={()=>setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-sand"><LayoutGrid size={16}/><span className="min-w-0 flex-1 truncate">{item.label}</span><ArrowUpRight size={13}/></Link>)}</div></section>}
    <p className="mt-4 index-tag">Navigation</p><div className="mt-2 grid gap-1 sm:grid-cols-2">{links.map(l=><Link key={l.path} to={user||l.path==="/"?contextualRoute(l.path,space):"/connexion?next="+encodeURIComponent(l.path)} aria-current={location.pathname===l.path?'page':undefined} onClick={()=>setOpen(false)} className={'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-sand '+(location.pathname===l.path?'bg-sand':'')}><l.icon size={18}/>{l.label}<ArrowUpRight size={13} className="ml-auto"/></Link>)}</div></>}
   </>}
   <Link to={user?"/plus":"/connexion"} onClick={()=>setOpen(false)} className="mt-3 block rounded-xl border border-line px-3 py-3 text-sm font-semibold sm:hidden">{user?"Studio ONE":"Connexion"}</Link>
   {user&&<div className="mt-4 border-t border-line pt-3"><button type="button" disabled={signingOut} onClick={()=>void leave()} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold hover:bg-sand"><LogOut size={18}/>{signingOut?'Déconnexion…':'Se déconnecter'}</button>{signOutError&&<p role="alert" className="px-3 text-xs text-muted">{signOutError}</p>}</div>}
  </div>}
 </div>
}
export default function AccountNavigation(){
 const {user}=useAuth();const location=useLocation();
 if(window.self!==window.top)return null;
 return <div className="sticky top-0 z-[45] h-[76px] bg-white/95 px-3 py-2.5 backdrop-blur-md print:hidden"><Capsule key={(user?.id||'visitor')+':'+location.key}/></div>
}

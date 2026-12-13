import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ArrowLeft,ArrowUpRight,CalendarDays,CalendarCheck,LayoutGrid,Menu,ShoppingBag,Activity,X,Search,House,Briefcase,LogOut} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {apiGet} from '../lib/api';
import {relevantWorkshopTools,workshopPath} from '../lib/workshopRegistry';
import {SOUTH_OPEN,NORTH_OPEN} from '../lib/capsuleEvents';
import NorthPortal from './NorthPortal';
import ToolPortalLink from './ToolPortalLink';
import {PORTAL_OPEN,openPortal,type PortalRequest} from '../lib/toolPortal';
import CapsuleAgenda from './CapsuleAgenda';
import {CAPSULE_CONTEXT_EVENT,type CapsuleSummary} from '../lib/capsuleContext';
import type {SpacesPayload} from '../contexts/SpacesContext';
import {useHeroMode,setHeroMode} from '../lib/heroMode';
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
 const location=useLocation(),navigate=useNavigate();const heroMode=useHeroMode()??'universes';
 const {user,signOut}=useAuth();const [signingOut,setSigningOut]=useState(false),[signOutError,setSignOutError]=useState('');
 async function leave(){if(signingOut)return;setSigningOut(true);setSignOutError('');try{await signOut();navigate('/connexion',{replace:true})}catch{setSignOutError('Déconnexion impossible. Réessayez.');setSigningOut(false)}}
 const [open,setOpen]=useState(false),[search,setSearch]=useState('');
 const [portal,setPortal]=useState<PortalRequest|null>(null),[portalRevision,setPortalRevision]=useState(0);
 const portalOrigin=useRef<HTMLElement|null>(null);
 useEffect(()=>{const handle=(e:Event)=>{portalOrigin.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setPortal((e as CustomEvent<PortalRequest>).detail);setSearch('');setOpen(true)};window.addEventListener(PORTAL_OPEN,handle);return()=>window.removeEventListener(PORTAL_OPEN,handle)},[]);
 useEffect(()=>{const closeSouth=()=>{setOpen(false);setPortal(null);setSearch('')};window.addEventListener(SOUTH_OPEN,closeSouth);return()=>window.removeEventListener(SOUTH_OPEN,closeSouth)},[]);
 useEffect(()=>{if(open)window.dispatchEvent(new Event(NORTH_OPEN))},[open]);
 const [snapshot,setSnapshot]=useState<SpacesPayload|null>(null);
 const [liveContext,setLiveContext]=useState<CapsuleSummary|null>(null);
 useEffect(()=>{const receive=(e:Event)=>setLiveContext((e as CustomEvent<CapsuleSummary|null>).detail);window.addEventListener(CAPSULE_CONTEXT_EVENT,receive);return()=>window.removeEventListener(CAPSULE_CONTEXT_EVENT,receive)},[]);
 const path=location.pathname;const isHome=path==='/'||path==='/univers';const isProduct=path==='/mariage'||/^\/(univers|metiers)\/[^/]+$/.test(path);const isStudio=path==='/studio'||path.startsWith('/studio/');const isPro=path==='/pro'||path.startsWith('/pro/');
 const profession=PROFESSIONS.find(p=>path==='/metiers/'+p.id);const universe=UNIVERSES.find(u=>path==='/univers/'+u.id||path==='/mariage'&&u.id==='mariage'||profession?.universe===u.id);
 const pageLinks=isHome?[['L’atelier','#atelier'],['Les univers','#univers'],['Les métiers','/metiers']]:isProduct?[['Outils','#outils'],['Modèle','#minisite'],['Atelier','#atelier'],['Journal','#journal'],['Méthode','#methode']]:[];
 const studioLinks=[['Tableau de bord','/studio'],['Éditeur du site','/studio/editeur'],['Invités & RSVP','/studio/invites'],['Plan de table','/studio/plan-de-table'],['Prestataires','/studio/prestataires'],['Programme','/studio/planning'],['Jour J','/studio/jour-j'],['Tâches','/studio/taches'],['Budget','/studio/budget'],['Idées','/studio/idees'],['Communication','/studio/communication'],['Messages','/studio/messages'],['Réglages','/studio/reglages']];
 const [tab,setTab]=useState<'universe'|'profession'|'instrument'|'context'|'agenda'>(isProduct||isPro||isStudio||isHome?'context':'universe');const [family,setFamily]=useState('');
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
  let live=true;setOwned([]);setSnapshot(null);setPrivateState('loading');
  apiGet<SpacesPayload>('/api/universe').then(r=>{if(live){setSnapshot(r);setOwned(Array.isArray(r.workspaces)?r.workspaces:[]);setPrivateState('ready')}}).catch(()=>{if(live)setPrivateState('error')});
  return()=>{live=false};
 },[open,user?.id,location.pathname,location.search,portalRevision]);
 const active=snapshot?.workspaces.find(s=>String(s.id)===space)||snapshot?.workspaces[0];
 const activeConfig=UNIVERSES.find(u=>u.id===active?.universe);const activeProfession=PROFESSIONS.find(p=>p.id===(active?.branding?.profession as {id?:string}|undefined)?.id);
 const localContext=(isStudio||isPro)?liveContext:null;
 const contextTitle=localContext?.title||profession?.label||universe?.label||(isStudio?'Mariage':active?.title||'Mon atelier');
 const contextLinks=localContext?localContext.links.map(e=>[e.label,e.to]):isStudio?studioLinks:isPro?(activeConfig?.workshop||[]).filter(e=>!['/pro/mariages','/pro/demandes','/pro/jour-j'].includes(e.route)||active?.universe==='mariage').map(e=>[e.label,e.route]):pageLinks;
 useEffect(()=>{setOpen(false);setSearch('');setTab(isHome||isProduct||isStudio||isPro?'context':'universe')},[location.pathname]);
 const searching=!!search.trim();
 const items=[...(user?instruments:[]),...ownedSpaceSearch(owned,UNIVERSES),...catalog];
 const results=groups.map(g=>({...g,items:searching?rankSearch(items.filter(i=>i.group===g.id),search,6):[]}));
 const count=results.reduce((n,g)=>n+g.items.length,0);
 const route=(item:SearchItem)=>contextualRoute(item.path,space);
 function choose(item:SearchItem){setOpen(false);setSearch('');navigate(route(item))}

 return <div ref={root} className="relative mx-auto w-full max-w-[1040px]">
  <nav aria-label="Navigation UNION" className="flex h-[56px] items-center gap-1 sm:gap-2 union-capsule rounded-[var(--union-radius-capsule)] bg-[var(--union-capsule-bg)] p-1.5 text-white shadow-sm ring-1 ring-black/10">
   <button type="button" aria-label="Revenir à la page précédente" onClick={()=>backTarget(window.history.state?.idx)==='history'?navigate(-1):navigate(user?'/espaces':'/')} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><ArrowLeft size={19}/></button>
   <Link to="/" className={(isHome?"shrink-0 text-[.8rem] sm:text-[1.05rem] ":"min-w-0 flex-1 lg:flex-none text-[1.05rem] ")+"truncate px-1 font-extrabold tracking-tight sm:px-2"}>AIME®</Link>
   {isHome?<div className="flex min-w-0 flex-1 justify-center"><div role="group" aria-label="Échelle PULSE" className="flex min-w-0 items-center rounded-full p-0.5">{([["universes","Univers"],["professions","Métiers"]] as const).map(([m,label])=><button type="button" key={m} aria-pressed={heroMode===m} onClick={()=>setHeroMode(m)} className={"min-h-11 rounded-full px-2 text-[11px] font-bold sm:px-4 sm:text-sm "+(heroMode===m?"bg-white text-ink":"text-white hover:bg-white/10")}>{label}</button>)}</div></div>:<div className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">{pageLinks.map(([label,to])=>to.startsWith("#")?<a key={to} href={to} className="whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold hover:bg-white/10">{label}</a>:<Link key={to} to={to} className="whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold hover:bg-white/10">{label}</Link>)}{(isPro||isStudio)&&<button type="button" onClick={()=>{setTab("context");setOpen(true)}} className="truncate rounded-full px-3 py-2 text-sm font-bold hover:bg-white/10">{contextTitle} ▾</button>}{!pageLinks.length&&!isPro&&!isStudio&&<><Link to="/univers" className="px-3 text-xs">Univers</Link><Link to="/metiers" className="px-3 text-xs">Métiers</Link></>}</div>}
   {user&&<button type="button" aria-label="Ouvrir mon agenda rapide" aria-expanded={open&&tab==="agenda"} onClick={()=>{setSearch("");setTab("agenda");setOpen(!(open&&tab==="agenda"))}} className="hidden sm:grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10"><CalendarDays size={18}/></button>}
   <button type="button" aria-label="Rechercher dans UNION" aria-expanded={open} aria-controls="union-capsule-menu" onClick={()=>{setOpen(true);requestAnimationFrame(()=>field.current?.focus())}} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10"><Search size={18}/></button>
   <Link to={user?"/espaces":"/connexion?next=%2Fespaces"} className="hidden h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black sm:flex">{user?"Mes espaces":"Connexion"} <ArrowUpRight size={15}/></Link>
   <button ref={toggle} type="button" aria-label={open?"Fermer":"Menu"} aria-expanded={open} aria-controls="union-capsule-menu" onClick={()=>{if(open)close();else{setOpen(true);requestAnimationFrame(()=>field.current?.focus())}}} className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/20 px-3 text-sm font-semibold hover:bg-white/10 sm:px-4">{open?<X size={18}/>:<Menu size={18}/>}<span className={isHome?"hidden sm:inline":""}>{open?'Fermer':'Menu'}</span></button>
  </nav>
  {open&&<div id="union-capsule-menu" className="absolute inset-x-0 top-[64px] max-h-[calc(100dvh-92px)] overflow-y-auto rounded-3xl border border-line bg-white p-4 text-ink shadow-xl sm:p-6">
   <label className="flex items-center gap-3 border-b border-line pb-3"><Search size={18}/><input ref={field} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Un métier, un outil, un espace…" aria-label="Rechercher dans UNION" onKeyDown={e=>{if(e.key==='Enter'&&searching){const first=results.flatMap(g=>g.items)[0];if(first){e.preventDefault();choose(first)}}}} className="min-w-0 flex-1 bg-transparent py-2 text-sm focus-visible:outline focus-visible:outline-2"/></label>
   {portal&&<div className="mt-4 border-b border-line pb-4"><div className="flex items-center justify-between gap-2"><button type="button" className="min-h-11 text-sm font-bold" onClick={()=>setPortal(null)}>← Tous les outils</button><button type="button" className="min-h-11 px-3" onClick={close}>Fermer</button></div><NorthPortal key={portal.path} request={portal} snapshot={snapshot} state={privateState} authenticated={!!user} refresh={async()=>{setPortalRevision(n=>n+1);window.dispatchEvent(new Event("union:data-changed"))}} close={close}/></div>}{!portal&&!searching&&<div className="mt-4 grid grid-cols-4 sm:grid-cols-5 gap-1 rounded-xl bg-sand p-1">{([{id:"context",label:"Cette page"},{id:"universe",label:"Univers"},{id:"profession",label:"Métiers"},{id:"instrument",label:"Atelier"},{id:"agenda",label:"Agenda"}] as const).map(t=><button key={t.id} type="button" aria-pressed={tab===t.id} onClick={()=>setTab(t.id)} className={"rounded-lg px-2 py-3 text-xs font-bold "+(tab===t.id?"bg-ink text-white":"hover:bg-white")}>{t.label}</button>)}</div>}
   {portal?null:searching?<div aria-label="Résultats de recherche">
    <p role="status" aria-live="polite" className="mt-4 text-xs text-muted">{count} résultat(s) affiché(s){privateState==='loading'?' · Recherche des espaces…':privateState==='error'?' · Espaces personnels indisponibles':''}</p>
    {results.map(g=>g.items.length>0&&<section key={g.id} className="mt-4"><p className="index-tag">{g.label}</p><div className="mt-1 grid gap-1 sm:grid-cols-2">{g.items.map(item=><Link key={item.id} to={route(item)} onClick={()=>{setOpen(false);setSearch('')}} className="flex min-w-0 items-center gap-2 rounded-xl px-3 py-3 hover:bg-sand focus-visible:outline focus-visible:outline-2"><div className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{item.label}</span><span className="block truncate text-xs text-muted">{item.detail}</span></div><ArrowUpRight size={14} className="shrink-0"/></ToolPortalLink>)}</div></section>)}
    {!count&&privateState!=='loading'&&<p className="py-5 text-sm text-muted">Aucun résultat. Essayez « devis », « saxophone » ou « location ».</p>}
   </div>:<>
    {tab==="agenda"&&<CapsuleAgenda authenticated={!!user} state={privateState} snapshot={snapshot} onClose={close}/>}
    {tab==="context"&&<section className="mt-4"><p className="index-tag">{contextTitle}</p>{localContext?.subtitle&&<p className="mt-1 text-xs text-muted">{localContext.subtitle}</p>}{localContext?.metrics&&<div className="mt-3 grid grid-cols-3 gap-2">{localContext.metrics.map(m=><div key={m.label} className="rounded-lg bg-sand p-3"><p className="text-xl font-bold">{m.value}</p><p className="text-xs text-muted">{m.label}</p></div>)}</div>}<div className="mt-2 grid grid-cols-2 gap-1">{contextLinks.map(([label,to])=>to.startsWith("#")?<a key={to} href={to} onClick={close} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-sand">{label}</a>:<Link key={to} to={to} onClick={close} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-sand">{label}</Link>)}</div>{localContext?.actions?.map(a=><button key={a.label} type="button" disabled={a.disabled} onClick={a.run} className="mt-2 mr-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold disabled:opacity-40">{a.label}</button>)}{(isProduct||isHome)&&<Link to={profession?"/espaces?univers="+(profession.universe==="mariage"?"professionnel":profession.universe)+"&creer=1&profession="+profession.id:universe?.id==="mariage"?"/studio":universe?"/espaces?univers="+universe.id+"&creer=1":"/espaces"} onClick={close} className="mt-3 block rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white">Créer mon atelier</Link>}{user&&active&&!isStudio&&<div className="mt-4 border-t border-line pt-4"><p className="text-sm font-bold">{active.title}</p><div className="mt-3 grid grid-cols-2 gap-2">{relevantWorkshopTools(active.universe,activeProfession).map(t=><ToolPortalLink key={t.id} to={workshopPath(t,active.id)} className="rounded-lg border border-line p-3 text-xs font-semibold">{t.label}</ToolPortalLink>)}</div><div className="mt-3 grid grid-cols-3 gap-2 text-center">{[[snapshot?.projects.filter(p=>p.workspace_id===active.id).length,"Projets"],[snapshot?.publications.filter(p=>p.workspace_id===active.id&&p.kind==="site").length,"Vitrine"],[snapshot?.agendaError?null:snapshot?.agenda?.filter(a=>a.workspace_id===active.id).length,"Agenda"]].map(([n,label])=><div key={String(label)} className="rounded-lg bg-sand p-2"><p className="text-lg font-bold">{n??"—"}</p><p className="text-xs">{label}</p></div>)}</div></div>}{!contextLinks.length&&!active&&<Link to="/espaces" onClick={close} className="mt-3 block text-sm underline">Mes espaces</Link>}</section>}
    {tab==="universe"&&<section className="mt-4"><Link to="/univers" onClick={close} className="text-sm font-bold underline">Tous les univers</Link><div className="mt-2 grid grid-cols-2 gap-1">{UNIVERSES.map(u=><Link key={u.id} to={u.id==="mariage"?"/mariage":"/univers/"+u.id} onClick={close} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-sand">{u.label}</Link>)}</div></section>}
    {tab==="profession"&&<section className="mt-4"><Link to="/metiers" onClick={close} className="text-sm font-bold underline">Tous les métiers</Link><select aria-label="Famille de métiers" value={family} onChange={e=>setFamily(e.target.value)} className="mt-3 w-full rounded-lg border border-line p-2 text-sm"><option value="">Toutes les familles</option>{[...new Set(PROFESSIONS.map(p=>p.family))].map(f=><option key={f}>{f}</option>)}</select><div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-0.5" data-testid="capsule-professions">{PROFESSIONS.filter(p=>!family||p.family===family).slice().sort((a,b)=>a.label.localeCompare(b.label,"fr")).map(p=><Link key={p.id} to={"/metiers/"+p.id} onClick={close} className="min-w-0 break-words rounded-md px-2 py-2 text-xs leading-snug hover:bg-sand">{p.label}</Link>)}</div></section>}
    {tab==="instrument"&&<>{owned.length>0&&<section className="mt-4"><p className="index-tag">Mes espaces</p><div className="mt-2 grid gap-1 sm:grid-cols-2">{ownedSpaceSearch(owned,UNIVERSES).map(item=><Link key={item.id} to={item.path} onClick={()=>setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-sand"><LayoutGrid size={16}/><span className="min-w-0 flex-1 truncate">{item.label}</span><ArrowUpRight size={13}/></Link>)}</div></section>}
    <p className="mt-4 index-tag">Navigation</p><div className="mt-2 grid gap-1 sm:grid-cols-2">{links.map(l=><ToolPortalLink key={l.path} to={contextualRoute(l.path,space)} aria-current={location.pathname===l.path?'page':undefined} onClick={()=>setOpen(false)} className={'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-sand '+(location.pathname===l.path?'bg-sand':'')}><l.icon size={18}/>{l.label}<ArrowUpRight size={13} className="ml-auto"/></ToolPortalLink>)}</div></>}
   </>}
   <Link to={user?"/plus":"/connexion"} onClick={()=>setOpen(false)} className="mt-3 block rounded-xl border border-line px-3 py-3 text-sm font-semibold sm:hidden">{user?"Studio ONE":"Connexion"}</Link>
   {user&&<div className="mt-4 border-t border-line pt-3"><button type="button" disabled={signingOut} onClick={()=>void leave()} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold hover:bg-sand"><LogOut size={18}/>{signingOut?'Déconnexion…':'Se déconnecter'}</button>{signOutError&&<p role="alert" className="px-3 text-xs text-muted">{signOutError}</p>}</div>}
  </div>}
 </div>
}
export default function AccountNavigation(){
 const {user}=useAuth();const location=useLocation();
 if(window.self!==window.top)return null;
 const overlay=location.pathname==="/"||location.pathname==="/univers"||location.pathname==="/mariage"||/^\/(univers|metiers)\/[^/]+$/.test(location.pathname);
 return <div data-union-chrome className={(overlay?"fixed inset-x-0 top-0 pointer-events-none ":"sticky top-0 h-[76px] ")+"z-[45] px-3 py-2.5 print:hidden"}><div className="pointer-events-auto mx-auto max-w-[1040px]"><Capsule key={user?.id||'visitor'}/></div></div>
}

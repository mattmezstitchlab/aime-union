import {Link} from 'react-router-dom';
import {ArrowUpRight,CalendarDays,CalendarCheck,LayoutGrid,PanelsTopLeft,ShoppingBag,BookOpen,Heart,Layers,LockKeyhole} from 'lucide-react';
import {WORKSHOP_TOOLS,workshopPath} from '../lib/workshopRegistry';
import {useAuth} from '../contexts/AuthContext';
import type {Space} from '../contexts/SpacesContext';
const icons={spaces:LayoutGrid,site:PanelsTopLeft,time:CalendarDays,booking:CalendarCheck,shop:ShoppingBag,journal:BookOpen,wedding:Heart,one:Layers};
export default function WorkshopOverview({space=null,universe,compact=false}:{space?:Space|null;universe?:string;compact?:boolean}){
 const {user,loading}=useAuth();
 const tools=universe==='mariage'?[WORKSHOP_TOOLS[6],...WORKSHOP_TOOLS.filter(t=>t.id!=='wedding')]:WORKSHOP_TOOLS;
 const entry=universe==='mariage'?'/studio':universe?'/espaces?univers='+encodeURIComponent(universe)+'&creer=1':'/espaces';
 const href=(path:string)=>user?path:'/connexion?next='+encodeURIComponent(path);
 return <section id={compact?'instruments':'atelier'} aria-labelledby={compact?'instruments-heading':'atelier-heading'} className={compact?'mt-10':'scroll-mt-20 border-t border-line bg-sand px-5 py-16 sm:px-8 sm:py-24'}>
 <div className="mx-auto max-w-[1500px]">
 <div className="flex flex-wrap items-end justify-between gap-5">
 <div><p className="index-tag mb-3">[ATELIER] · L’ESPACE DE TRAVAIL</p><h2 id={compact?'instruments-heading':'atelier-heading'} className={compact?'text-3xl font-extrabold uppercase tracking-tight':'max-w-3xl text-[2.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[3.6rem]'}>{compact?'Mes instruments.':<>Ce que vous créez.<br/>Ce que vous organisez.</>}</h2></div>
 {!compact&&<p className="max-w-md text-sm leading-relaxed text-muted">Une vitrine est le côté visible. Votre atelier privé est l’endroit où vous créez vos contenus, organisez votre temps et gérez vos activités.</p>}
 </div>
 <div className="mt-8 overflow-hidden rounded-xl border border-line bg-white shadow-sm">
 <div className="flex flex-wrap items-center justify-between gap-3 bg-ink px-5 py-4 text-white"><span className="font-extrabold tracking-tight">UNION. <span className="ml-2 text-xs font-medium text-white/65">ATELIER</span></span><span className="flex items-center gap-2 text-xs"><LockKeyhole size={14}/>{loading?'Vérification de la session':user?'Votre compte personnel':'Espace privé · connexion requise'}</span></div>
 <div className="grid min-w-0 md:grid-cols-[200px_minmax(0,1fr)]">
 <nav aria-label="Instruments de l’atelier" className="border-b border-line bg-white p-3 md:border-b-0 md:border-r">
 <p className="index-tag px-3 py-2">Navigation</p><div className="grid grid-cols-2 gap-1 md:grid-cols-1">{tools.map(t=>{const Icon=icons[t.id];return <Link key={t.id} to={href(workshopPath(t,space?.id))} className="flex min-w-0 items-center gap-2 rounded-md px-3 py-2.5 text-xs font-semibold hover:bg-sand"><Icon size={16} className="shrink-0"/><span className="min-w-0">{t.label}</span></Link>})}</div>
 </nav>
 <div className="min-w-0 p-4 sm:p-6">
 <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="index-tag">{space?'Espace actif':'Votre espace de travail'}</p><p className="mt-2 break-words text-2xl font-extrabold tracking-tight">{space?.title||'Une identité. Plusieurs activités.'}</p><p className="mt-2 text-sm text-muted">{user?'Ouvrez un instrument pour travailler avec vos propres données.':'Connectez-vous pour ouvrir les outils réels. Aucune donnée de compte n’est affichée publiquement.'}</p></div>{!compact&&<Link to={href(entry)} className="inline-flex items-center gap-2 bg-ink px-4 py-3 text-xs font-semibold uppercase text-white">{user?'Ouvrir mon atelier':'Accéder à mon atelier'}<ArrowUpRight size={14}/></Link>}</div>
 <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{tools.filter(t=>t.id!=='spaces').map(t=>{const Icon=icons[t.id];return <Link key={t.id} to={href(workshopPath(t,space?.id))} className="group min-w-0 overflow-hidden rounded-lg border border-line bg-white hover:border-ink"><div className="relative aspect-[2.6/1] bg-sand"><img src={t.image} alt="" loading="lazy" className="h-full w-full object-cover grayscale"/><span className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-full bg-white"><Icon size={16}/></span></div><div className="p-3"><p className="flex items-center justify-between gap-2 font-bold">{t.label}<ArrowUpRight size={14} className="shrink-0"/></p><p className="mt-2 text-xs leading-relaxed text-muted">{t.description}</p></div></Link>})}</div>
 <p className="mt-5 border-t border-line pt-3 text-xs leading-relaxed text-muted">La collaboration, les réservations publiques et les transactions restent fermées tant que leur activation n’est pas validée.</p>
 </div></div></div>
 </div></section>
}

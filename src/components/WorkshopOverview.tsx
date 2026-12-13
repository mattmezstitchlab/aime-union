import ToolPortalLink from './ToolPortalLink';
import {Link} from 'react-router-dom';
import {ArrowUpRight,CalendarDays,CalendarCheck,LayoutGrid,PanelsTopLeft,ShoppingBag,BookOpen,Heart,Layers,LockKeyhole,Users} from 'lucide-react';
import {relevantWorkshopTools,workshopPath} from '../lib/workshopRegistry';
import {useAuth} from '../contexts/AuthContext';
import {UNIVERSES} from '../lib/universes';
import {PROFESSIONS} from '../lib/professionRegistry';
import type {Space} from '../contexts/SpacesContext';
const icons={spaces:LayoutGrid,site:PanelsTopLeft,time:CalendarDays,booking:CalendarCheck,shop:ShoppingBag,journal:BookOpen,memoria:BookOpen,wedding:Heart,one:Layers,relations:Users};
export default function WorkshopOverview({space=null,universe,profession,compact=false}:{space?:Space|null;universe?:string;profession?:typeof PROFESSIONS[number];compact?:boolean}){
 const {user}=useAuth();const id=universe||space?.universe;const configured=(space?.branding?.profession as {id?:string}|undefined)?.id;const métier=profession||PROFESSIONS.find(p=>p.id===configured);
 const tools=relevantWorkshopTools(id,métier);const title=métier?.label||UNIVERSES.find(u=>u.id===id)?.label||'Universel';
 const entry=id==='mariage'&&!métier?'/studio':id?'/espaces?univers='+encodeURIComponent(id)+'&creer=1'+(métier?'&profession='+encodeURIComponent(métier.id):''):'/espaces';
 const href=(path:string)=>user?path:'/connexion?next='+encodeURIComponent(path);
 return <section id={compact?'instruments':'atelier'} aria-labelledby={compact?'instruments-heading':'atelier-heading'} className={compact?'mt-8':'scroll-mt-24 border-t border-line bg-sand px-5 py-10 sm:px-8 sm:py-14'}>
 <div className="mx-auto max-w-[980px]"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="index-tag">[ATELIER] · ESPACE DE TRAVAIL</p><h2 id={compact?'instruments-heading':'atelier-heading'} className="mt-2 text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">{space?.title||'Atelier '+title}</h2></div><Link to={href(space?'/espaces':entry)} className="inline-flex items-center gap-2 bg-ink px-4 py-3 text-xs font-semibold uppercase text-white">{space?'Mes espaces':'Créer mon espace'}<ArrowUpRight size={14}/></Link></div>
 <div className="mt-4 overflow-hidden rounded-xl border border-line bg-white"><div className="flex items-center justify-between gap-2 bg-ink px-4 py-3 text-white"><span className="text-sm font-bold">AIME® <span className="ml-1 text-xs font-normal text-white/70">{title}</span></span><span className="flex items-center gap-1 text-xs"><LockKeyhole size={12}/> Privé</span></div>
 <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">{tools.map(t=>{const Icon=icons[t.id];const content=<><Icon size={18}/><span className="min-w-0"><span className="block text-sm font-bold">{t.label}</span><span className="mt-1 block text-xs text-muted">{t.description}</span></span></>;return <ToolPortalLink key={t.id} to={workshopPath(t,space?.id)} className="flex min-w-0 items-start gap-2 bg-white p-3 hover:bg-sand focus-visible:outline focus-visible:outline-2">{content}</ToolPortalLink>})}</div>
 {métier&&<div className="border-t border-line px-4 py-3"><p className="index-tag">Informations métier</p><p className="mt-1 text-xs text-muted">{métier.fields.join(' · ')}</p><p className="mt-2 text-xs font-semibold">{métier.offers.join(' · ')}</p></div>}
 </div><p className="mt-3 text-xs text-muted">{space?'Outils de votre espace actif.':'Présentation des outils existants adaptés à cette activité. Créez votre espace pour les utiliser avec vos propres données.'} Les réservations publiques et paiements restent fermés.</p></div></section>
}

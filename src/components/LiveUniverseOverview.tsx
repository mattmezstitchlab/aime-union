import {useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {useAuth} from '../contexts/AuthContext';
import {useSpaces} from '../contexts/SpacesContext';
import PersonalAgenda from '../pages/PersonalAgenda';
import LiveConductor from './LiveConductor';
import {Card,Select,Spinner,ErrorState} from './ui';
export default function LiveUniverseOverview({universe}:{universe:string}){
 const {user,loading:authLoading}=useAuth();const {data,loading,error,refresh,activeSpace}=useSpaces();const location=useLocation();
 const [chosen,setChosen]=useState<number|null>(null);
 const spaces=(data?.workspaces||[]).filter(s=>s.universe===universe);
 const space=spaces.find(s=>s.id===chosen)||spaces.find(s=>s.id===activeSpace?.id)||spaces[0];
 const create='/espaces?univers='+encodeURIComponent(universe)+'&creer=1';
 const login='/connexion?next='+encodeURIComponent(location.pathname+location.search+'#live');
 const guest=!user;
 return <section id="live" className="scroll-mt-24 bg-[#101010] px-4 py-12 text-white sm:px-8 sm:py-16" aria-label="Les instruments UNION LIVE"><div className="mx-auto max-w-[1500px]"><p className="text-xs font-semibold tracking-widest text-white/65">UNION LIVE · LE TEMPS COMMUN</p><h2 className="mt-4 text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-6xl">Votre atelier en action.</h2><p className="mt-4 max-w-xl text-base text-white/75">Les instruments fonctionnent directement sur cette page, avec le même agenda que vos espaces.</p>
 <div className="mt-6 min-w-0 rounded-2xl bg-white p-3 text-black sm:p-5">
 {authLoading||(!guest&&loading)?<Spinner/>:!guest&&error?<ErrorState message={error} onRetry={refresh}/>:guest?<><div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4"><p className="text-sm">Interface réelle en lecture libre, sans données personnelles. Connectez-vous pour enregistrer vos moments.</p><Link className="rounded-lg bg-ink px-5 py-3 font-semibold text-white" to={login}>Se connecter</Link></div><LiveConductor rows={[]} spaceId={null} onEdit={()=>{}} canEdit={()=>false} visitorMode/></>:!space?<><Card className="mb-4 p-4"><h3 className="text-lg font-bold">Votre espace dans cet univers</h3><p className="mt-2 text-sm text-muted">Créez un espace pour activer les instruments avec vos données privées.</p><Link className="mt-3 inline-block rounded-lg bg-ink px-5 py-3 font-semibold text-white" to={create}>Créer mon espace</Link></Card><LiveConductor rows={[]} spaceId={null} onEdit={()=>{}} canEdit={()=>false} visitorMode/></>:<><label className="block text-sm font-bold">Espace actif de cet univers<Select value={String(space.id)} onChange={e=>setChosen(Number(e.target.value))}>{spaces.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</Select></label><PersonalAgenda key={space.id} workspaceMode embeddedSpaceId={space.id} initialView="live"/></>}
 </div><p className="mt-4 text-sm text-white/65">ROOM : plan schématique. ACCESS : partage sur demande, si le pilote serveur est activé. Le programme de l’ancien atelier mariage conserve sa source distincte.</p></div></section>
}

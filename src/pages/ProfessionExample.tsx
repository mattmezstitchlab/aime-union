import {Link,useParams,useSearchParams} from 'react-router-dom';
import {PROFESSIONS} from '../lib/professionRegistry';
import {professionTemplate,PROFESSION_EXAMPLES} from '../lib/professionExamples';
import {UNIVERSES} from '../lib/universes';
import UniversalSite from '../components/UniversalSite';
export default function ProfessionExample(){
 const {id=''}=useParams();const [params]=useSearchParams();const mode=params.get('embed');const embedded=mode==='desktop'||mode==='mobile'||mode==='mobile-full';
 const p=PROFESSIONS.find(p=>p.id===id);const u=UNIVERSES.find(u=>u.id===p?.universe);const e=p&&u?professionTemplate(id,u.cover):null;
 if(!p||!u||!e)return <main className="p-8"><h1>Modèle introuvable</h1><Link to="/metiers">Tous les métiers</Link></main>;
 return <div data-union-embedded-example={embedded?mode:undefined} className={mode==='mobile-full'?'union-example-full':undefined}><UniversalSite key={id} demo title={e.title} blocks={e.blocks} branding={{accent:u.accent}}/><footer className="bg-ink px-5 py-6 text-sm text-white sm:px-8"><div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3"><span>{PROFESSION_EXAMPLES[id]?'Exemple fictif':'Gabarit à personnaliser'} · Image d’ambiance · Aucune donnée transmise.</span>{!embedded&&<Link className="underline" to={'/metiers/'+id}>Retour au métier</Link>}</div></footer></div>;
}

import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { UNIVERSES, universeLandingPath, universeStartPath } from '../lib/universes';
import UniversalSite from '../components/UniversalSite';
import {getUniverseExample} from '../lib/universeExamples';
export default function UniverseExample(){
  const {id=''}=useParams();
  const [params]=useSearchParams();
  const mode=params.get('embed');
  const embedded=mode==='desktop'||mode==='mobile'||mode==='mobile-full';
  if(id==='mariage')return <Navigate to="/site/demonstration" replace/>;
  const u=UNIVERSES.find(x=>x.id===id);
  if(!u)return <main className="p-8"><h1>Univers introuvable</h1><Link to="/univers">Retour aux univers</Link></main>;
  const example=getUniverseExample(u);
  if(!example)return <main className="p-8"><h1>Exemple en préparation</h1><Link to={universeLandingPath(u.id)}>Retour à l’univers</Link></main>;
  return <div data-union-embedded-example={embedded?mode:undefined} className={mode==='mobile-full'?'union-example-full':undefined}>
    <UniversalSite key={u.id} demo title={example.title} subtitle={u.signature} branding={{accent:example.accent}} blocks={example.blocks} vocabulary={u.vocabulary}/>
    <div className="bg-ink px-5 pb-8 text-white sm:px-8"><div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5 text-xs text-white/75"><span>Exemple fictif conçu avec UNION · aucune donnée transmise.</span>{!embedded&&<><Link className="underline" to={universeLandingPath(u.id)}>Retour à l’univers</Link><Link className="border border-white/50 px-4 py-2 text-white" to={universeStartPath(u.id)}>Créer mon espace</Link></>}</div></div>
  </div>;
}

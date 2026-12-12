import { Link, Navigate, useParams } from 'react-router-dom';
import { UNIVERSES, universeLandingPath, universeStartPath } from '../lib/universes';
import UniversalSite from '../components/UniversalSite';
import {getUniverseExample} from '../lib/universeExamples';
export default function UniverseExample(){
  const {id=''}=useParams();
  if(id==='mariage')return <Navigate to="/site/demonstration" replace/>;
  const u=UNIVERSES.find(x=>x.id===id);
  if(!u)return <main className="p-8"><h1>Univers introuvable</h1><Link to="/univers">Retour aux univers</Link></main>;
  const example=getUniverseExample(u);
  if(!example)return <main className="p-8"><h1>Exemple en préparation</h1><Link to={universeLandingPath(u.id)}>Retour à l’univers</Link></main>;
  return <div>
    <div className="border-b border-line bg-sand p-4 text-sm">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3">
        <Link className="font-bold uppercase" to={universeLandingPath(u.id)}>Union · {u.label}</Link>
        <span>Exemple fictif, aucune publication ni donnée personnelle.</span>
        <Link className="border border-ink px-3 py-2 text-xs font-bold uppercase" to={universeStartPath(u.id)}>Créer mon espace</Link>
      </div>
    </div>
    <UniversalSite demo title={example.title} subtitle={u.signature} branding={{accent:u.accent}} blocks={example.blocks} vocabulary={u.vocabulary}/>
  </div>;
}

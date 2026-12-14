import { Link, Navigate, useParams } from 'react-router-dom';
import { UNIVERSES } from '../lib/universes';
import { UniverseProductLanding } from './MariageLanding';

export default function UniverseExplore() {
  const {id=''}=useParams();
  if (id==='mariage') return <Navigate to="/mariage" replace />;
  const universe=UNIVERSES.find(u=>u.id===id);
  if (!universe) return <main className="mx-auto max-w-xl p-12"><h1 className="text-2xl font-bold">Univers introuvable</h1><Link className="mt-4 inline-block underline" to="/univers">Découvrir les univers</Link></main>;
  return <UniverseProductLanding key={id} universe={universe}/>;
}

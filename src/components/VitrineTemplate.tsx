import {professionCover} from '../lib/professionCover';
import {initialWorkspaceBlocks} from '../../api/_universes.js';
import {Link} from 'react-router-dom';
import {universeStartPath,type Universe} from '../lib/universes';
import type {PROFESSIONS} from '../lib/professionRegistry';
export default function VitrineTemplate({universe,profession,mode}:{universe:Universe;profession?:typeof PROFESSIONS[number];mode:string|null}){
 const embedded=mode==='desktop'||mode==='mobile'||mode==='mobile-full';
 const title=profession?.label||universe.label;
 const fields=profession?profession.fields:initialWorkspaceBlocks(universe.id).filter(b=>b.type!=='hero').map(b=>b.title);
 const destination=universeStartPath(profession&&universe.id==='mariage'?'professionnel':universe.id)+(profession?'&profession='+encodeURIComponent(profession.id):'');
 return <main data-union-embedded-example={embedded?mode:undefined} className={'min-h-screen bg-white '+(mode==='mobile-full'?'union-example-full':'')}>
 <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-5 sm:px-8"><span className="font-extrabold tracking-tight">UNION.</span><span className="index-tag">Modèle à personnaliser</span></header>
 <section className="relative flex min-h-[480px] items-end overflow-hidden bg-ink px-5 py-10 text-white sm:px-10"><img src={professionCover(profession?.id,universe.cover)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55"/><div className="relative max-w-3xl"><p className="mb-4 text-xs font-semibold uppercase tracking-widest">{title}</p><h1 className="text-[clamp(2.5rem,7vw,5.5rem)] font-extrabold uppercase leading-none tracking-tight">{universe.id==='mariage'&&!profession?'Votre mariage.':'Votre vitrine.'}</h1><p className="mt-5 max-w-lg text-sm text-white/90">Votre identité, vos contenus, vos informations. Composez votre page dans UNION.</p><Link to={destination} target={embedded?'_top':undefined} className="mt-6 inline-block bg-white px-5 py-3 text-xs font-bold uppercase text-ink">Créer mon espace</Link></div></section>
 <section className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8"><p className="index-tag">Structure du modèle</p><h2 className="mt-4 text-3xl font-extrabold">Les informations à renseigner.</h2><p className="mt-3 text-sm text-muted">Aucun nom, rendez-vous, prix ou client n’est prérempli.</p><div className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">{fields.map((field,i)=><div className="bg-white p-5" key={field+'-'+i}><p className="index-tag">{String(i+1).padStart(2,'0')}</p><h3 className="mt-2 font-bold">{field}</h3><p className="mt-3 text-sm text-muted">À renseigner dans votre espace.</p></div>)}</div></section>
 <footer className="bg-ink px-5 py-8 text-white"><Link to={destination} target={embedded?'_top':undefined} className="font-semibold underline">Créer mon espace UNION</Link></footer>
 </main>
}

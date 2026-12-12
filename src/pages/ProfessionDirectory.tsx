import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {ArrowRight,Search} from 'lucide-react';
import {PROFESSIONS,PROPOSED_UNIVERSES} from '../lib/professionRegistry';
import {PROFESSION_EXAMPLES} from '../lib/professionExamples';
import {UNIVERSES} from '../lib/universes';
import {UniverseProductLanding} from './MariageLanding';
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function ProfessionDirectory(){
 const {id}=useParams();const [query,setQuery]=useState('');const [family,setFamily]=useState('');
 const selected=id?PROFESSIONS.find(p=>p.id===id):null;
 if(id&&!selected)return <main className="p-8"><h1>Métier introuvable</h1><Link to="/metiers" className="underline">Retour aux métiers</Link></main>;
 if(selected){
  const u=UNIVERSES.find(x=>x.id===selected.universe)!;
  return <UniverseProductLanding key={selected.id} universe={u} profession={selected}/>;
 }
 const families=[...new Set(PROFESSIONS.map(p=>p.family))];
 const filtered=PROFESSIONS.filter(p=>(!family||p.family===family)&&normalize([p.label,p.family,...p.fields,...p.offers].join(' ')).includes(normalize(query.trim())));
 return <main className="min-h-screen bg-white"><a className="union-skip-link" href="#registre-metiers">Aller au contenu principal</a><header className="border-b border-line"><div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8"><Link to="/" className="font-extrabold">UNION</Link><Link to="/univers" className="text-xs font-semibold uppercase">Les univers</Link><Link to="/espaces" className="bg-ink px-4 py-3 text-xs text-white">Mes espaces</Link></div></header>
 <section id="registre-metiers" tabIndex={-1} className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8"><p className="index-tag">Registre des métiers · Modèles de vitrines</p><h1 className="mt-5 max-w-4xl text-5xl font-extrabold uppercase leading-none tracking-tight sm:text-7xl">Tout le monde a quelque chose à proposer.</h1><p className="mt-6 max-w-2xl text-lg text-muted">Explorez les métiers, leurs informations essentielles et les exemples de vitrines. Ce registre présente des modèles, pas un annuaire de professionnels inscrits.</p>
 <div className="mt-10 grid gap-3 sm:grid-cols-[1fr_280px]"><label className="flex items-center gap-3 border border-line p-4"><Search size={20}/><input aria-label="Rechercher un métier" className="w-full bg-transparent outline-none" placeholder="Photographe, artisan, musique…" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Famille de métiers" className="border border-line bg-white p-4" value={family} onChange={e=>setFamily(e.target.value)}><option value="">Tous les métiers</option>{families.map(f=><option key={f}>{f}</option>)}</select></div>
 <p className="mt-5 text-sm text-muted">{filtered.length} métiers · {filtered.filter(p=>PROFESSION_EXAMPLES[p.id]).length} vitrines illustrées</p>
 <div className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">{filtered.map(p=><Link key={p.id} to={'/metiers/'+p.id} className="group flex min-w-0 flex-col bg-white hover:bg-sand"><div className="overflow-hidden"><img src={UNIVERSES.find(u=>u.id===p.universe)?.cover} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-105"/></div><div className="flex flex-1 flex-col gap-3 p-6"><p className="index-tag">{p.family}</p><h2 className="text-xl font-bold">{p.label}</h2><p className="flex-1 text-sm leading-relaxed text-muted">{p.fields.join(' · ')}</p><span className="flex items-center justify-between border-t border-line pt-3 text-xs font-semibold uppercase">{PROFESSION_EXAMPLES[p.id]?'Voir la vitrine exemple':'Voir le modèle métier'}<ArrowRight size={14}/></span></div></Link>)}</div>{!filtered.length&&<p className="py-8">Aucun métier ne correspond à cette recherche.</p>}
 </section><section className="border-t border-line bg-sand px-5 py-14 sm:px-8"><div className="mx-auto max-w-[1500px]"><p className="index-tag">Extensions envisagées · non activées</p><h2 className="mt-4 text-3xl font-extrabold">Les prochains univers à construire.</h2><div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">{PROPOSED_UNIVERSES.map(x=><article key={x.id} className="bg-white p-5"><h3 className="font-bold">{x.label}</h3><p className="mt-2 text-sm text-muted">{x.description}</p></article>)}</div></div></section></main>;
}

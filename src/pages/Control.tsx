import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Card} from '../components/ui';
import {MODULES,STAGES,EVIDENCE,dependencyClosure,readiness,type Stage} from '../lib/controlRegistry';
const base='https://github.com/mattmezstitchlab/aime-union';
export default function Control(){
 const [filter,setFilter]=useState<Stage|'all'>('all');
 const [selected,setSelected]=useState('connect');
 const module=MODULES.find(m=>m.id===selected)!;
 const stats=readiness();
 const filtered=MODULES.filter(m=>filter==='all'||m.stage===filter);
 return <main className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
  <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4"><Link to="/espaces" className="text-sm font-semibold">UNION · Mes espaces</Link><p className="index-tag">CONTROL / État du dépôt</p></header>
  <h1 className="mt-10 text-5xl font-extrabold uppercase tracking-tight">Le système.<br/>Ses dépendances.</h1>
  <p className="mt-5 max-w-2xl text-sm text-muted">Instantané documenté des capacités, de leurs preuves et des conditions de mise en service. Ce tableau ne sonde pas les services en direct et ne constitue pas un contrôle d’administration.</p>
  <div className="mt-5 border border-line p-4"><p className="text-sm font-bold">Production : non vérifiée</p><p className="mt-2 text-xs text-muted">Instantané de référence : <a className="underline" href={base+'/commit/'+EVIDENCE.commit} target="_blank" rel="noreferrer">{EVIDENCE.commit.slice(0,7)}</a>. Les résultats CI ne prouvent ni un déploiement, ni la santé de la base hébergée.</p></div>
  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{([{n:stats.preview,t:'Code preview'},{n:stats.lab,t:'Recette isolée'},{n:stats.demo,t:'Démonstration'},{n:stats.planned,t:'À construire'}]).map(x=><Card key={x.t} className="p-4"><p className="text-4xl font-extrabold tabular-nums">{x.n}</p><p className="mt-2 text-xs text-muted">{x.t}</p></Card>)}</div>
  <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer les modules">{(['all','preview','lab','demo','planned'] as const).map(f=><button type="button" key={f} onClick={()=>setFilter(f)} aria-pressed={filter===f} className={'border border-line px-3 py-2 text-xs font-semibold '+(filter===f?'bg-ink text-white':'hover:bg-sand')}>{f==='all'?'Tous':STAGES[f]}</button>)}</div>
  <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
   <div className="grid gap-3 sm:grid-cols-2">{filtered.map(m=><button type="button" key={m.id} onClick={()=>setSelected(m.id)} aria-pressed={selected===m.id} className={'border p-5 text-left '+(selected===m.id?'border-ink bg-sand':'border-line hover:bg-sand')}><p className="index-tag">{STAGES[m.stage]}</p><h2 className="mt-2 text-xl font-extrabold">{m.name}</h2><p className="mt-2 text-sm text-muted">{m.summary}</p></button>)}</div>
   <Card className="self-start space-y-4 p-5" ><p className="index-tag">Détail du module</p><h2 className="text-3xl font-extrabold">{module.name}</h2><p className="text-sm">{module.summary}</p><div className="border-t border-line pt-4"><p className="font-bold text-sm">Dépendances directes</p><div className="mt-2 flex flex-wrap gap-2">{module.dependencies.length?module.dependencies.map(id=><button key={id} onClick={()=>{setFilter('all');setSelected(id)}} className="border border-line px-2 py-1 text-xs">{id.toUpperCase()}</button>):<span className="text-xs text-muted">Aucune</span>}</div><p className="mt-3 text-xs text-muted">{dependencyClosure(module.id).length} dépendance(s) transitives</p></div><div className="border-t border-line pt-4"><p className="font-bold text-sm">Condition avant activation</p><p className="mt-2 text-sm text-muted">{module.gate}</p></div>{module.proof&&<a href={base+'/actions/runs/'+EVIDENCE[module.proof]} className="block text-sm underline" target="_blank" rel="noreferrer">Consulter la preuve CI de référence</a>}{module.route&&<Link to={module.route} className="block text-sm underline">Ouvrir l’interface existante</Link>}</Card>
  </div>
  <section className="mt-12 border-t border-line pt-6"><h2 className="text-2xl font-extrabold uppercase">Portes de mise en service.</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{['Migration additive et isolation hébergées','Frontière serveur transactionnelle unique','Recette navigateur multi-comptes','Paiements test PSP et rapprochement','Permissions publiques et consentements','Procédure de rollback et supervision réelle'].map(x=><div key={x} className="border border-line p-4"><p className="text-xs text-muted">À vérifier</p><p className="mt-2 font-semibold">{x}</p></div>)}</div></section>
 </main>
}

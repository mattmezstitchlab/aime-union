import {useState,useEffect} from 'react';
import {Check,Users,CalendarDays,Inbox,Clock,CheckCircle2,Archive} from 'lucide-react';
import {Card} from './ui';
import {commitmentViews,groupCommitments,commitmentLabel,type CommitmentView} from '../lib/commitmentViews';
import type {CollectiveCommitment} from '../lib/collectiveClient';
import {localDateLabel,localTimeLabel} from '../lib/timePresentation';

export default function CommitmentRegister({items,mode}:{items:readonly CollectiveCommitment[];mode:'demo'}){
 const [view,setView]=useState<CommitmentView>('action');
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),60000);return()=>window.clearInterval(timer)},[]);
 const grouped=groupCommitments(items,now);
 const icons={action:Inbox,pending:Clock,confirmed:CheckCircle2,history:Archive};
 const covers:Record<number,string>={1:'culture',2:'evenement',3:'mariage',4:'professionnel',5:'artiste'};
 return <section className="mt-12 border-t border-line pt-6" aria-labelledby="commitment-heading">
 <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="index-tag">04 · UNION SYNC / Démonstration</p><h2 id="commitment-heading" className="mt-2 text-3xl font-extrabold uppercase tracking-tight">Mes engagements.</h2><p className="mt-3 max-w-2xl text-sm text-muted">Un registre commun à tous les métiers. {mode==='demo'?'Exemples fictifs uniquement : aucun engagement réel ni agenda connecté.':''}</p></div><img src="/images/universes/evenement.jpg" alt="" className="hidden h-20 w-64 object-cover grayscale lg:block" loading="lazy"/></div>
 <div role="group" aria-label="Filtrer les engagements" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">{commitmentViews.map(v=><button type="button" key={v.id} aria-pressed={view===v.id} onClick={()=>setView(v.id)} className={'border border-line p-4 text-left '+(view===v.id?'bg-ink text-white':'hover:bg-sand')}><span className="mb-2 block">{(()=>{const Icon=icons[v.id];return <Icon size={20} aria-hidden="true"/>})()}</span><span className="block text-3xl font-extrabold tabular-nums">{grouped[v.id].length}</span><span className="text-sm font-bold">{v.label}</span></button>)}</div>
 <p className="mt-3 text-xs text-muted" role="status">{grouped[view].length} engagement(s) fictif(s) · {commitmentViews.find(v=>v.id===view)?.label}</p>
 <div className="mt-4 grid gap-3 lg:grid-cols-2">{grouped[view].map(item=><Card key={item.id} className="space-y-4 overflow-hidden p-5"><img src={'/images/universes/'+(covers[item.id]||'evenement')+'.jpg'} alt="" loading="lazy" className="-mt-5 -ml-5 h-28 w-[calc(100%+2.5rem)] max-w-none object-cover grayscale"/><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="index-tag">{item.role==='coordinator'?'Organisateur':'Prestataire'}</p><h3 className="mt-2 text-xl font-bold">{item.title}</h3></div><span className="border border-line px-2 py-1 text-xs">{commitmentLabel(item,now)}</span></div><p className="flex flex-wrap items-center gap-2 text-sm"><CalendarDays size={16} aria-hidden="true"/>{localDateLabel(item.starts_at)} · {localTimeLabel(item.starts_at)} – {localTimeLabel(item.ends_at)}</p><div className="flex items-center gap-2 border-t border-line pt-4">{[0,1].map(i=><span key={i} aria-hidden="true" className={'flex h-8 w-8 items-center justify-center rounded-full '+(i<item.accepted_count?'bg-ink text-white':'bg-sand text-muted')}>{i<item.accepted_count?<Check size={16}/>:<Users size={15}/>}</span>)}<span className="text-sm">{item.accepted_count}/2 accords</span><span className="ml-auto text-xs text-muted">Version {item.version}</span></div>{item.role==='provider'&&<p className="text-xs text-muted">{item.my_accepted?'Votre accord fictif est enregistré.':item.can_accept?'Une réponse serait attendue en mode connecté.':'Aucune action disponible.'}</p>}</Card>)}</div>
 {!grouped[view].length&&<p className="mt-4 border border-line p-5 text-sm text-muted">Aucun engagement dans cette vue.</p>}
 <p className="mt-4 text-xs text-muted">Le passage d’une date dans le passé ne prouve pas qu’une prestation a été réalisée. Les états sont distincts de la temporalité.</p>
 </section>;
}

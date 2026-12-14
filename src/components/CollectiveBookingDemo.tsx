import {useReducer,useState} from 'react';
import {CalendarDays,Camera,Music2,Users} from 'lucide-react';
import {Button,Card,Field,Input,Select} from './ui';
import {collectiveDemoReducer,collectiveAgenda,initialCollectiveDemo} from '../lib/collectiveDemo';
import {localBookingWindows} from '../lib/bookingTemplates';
import {localDateLabel,localTimeLabel} from '../lib/timePresentation';

const providers=[{name:'Musicien',detail:'Animation musicale',icon:Music2},{name:'Photographe',detail:'Reportage photo',icon:Camera}] as const;
const dateKey=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export default function CollectiveBookingDemo({ownedSpace,freeOffers}:{ownedSpace:boolean;freeOffers:number}){
 const [state,dispatch]=useReducer(collectiveDemoReducer,undefined,initialCollectiveDemo);
 const [title,setTitle]=useState('Mariage · Camille & Gabriel');
 const [date,setDate]=useState(()=>dateKey(new Date(Date.now()+86400000)));
 const [start,setStart]=useState('14:00');
 const [duration,setDuration]=useState('120');
 const [interval,setInterval]=useState<{start:string;end:string}|null>(null);
 const [error,setError]=useState('');
 const locked=state.status!=='draft';
 const allocations=collectiveAgenda(state);
 const status={draft:'Brouillon',requested:'En attente des accords',confirmed:'Confirmé dans la simulation',cancelled:'Annulé dans la simulation'}[state.status];
 function request(){
  try{
   if(!title.trim())throw Error('Indiquez le nom de l’événement.');
   const [hours,minutes]=start.split(':').map(Number);
   const endMinutes=hours*60+minutes+Number(duration);
   if(!Number.isFinite(endMinutes)||endMinutes>=1440)throw Error('Choisissez un créneau dans la même journée.');
   const end=String(Math.floor(endMinutes/60)).padStart(2,'0')+':'+String(endMinutes%60).padStart(2,'0');
   const [w]=localBookingWindows(date,start,end,1);
   if(!w||Date.parse(w.windowStart)<=Date.now()||Date.parse(w.windowEnd)-Date.parse(w.windowStart)!==Number(duration)*60000)throw Error('Choisissez un créneau futur de la durée indiquée.');
   setInterval({start:w.windowStart,end:w.windowEnd});setError('');dispatch({type:'request'});
  }catch(e){setError(e instanceof Error?e.message:'Créneau invalide.')}
 }
 function accept(provider:0|1){
  if(state.conflict&&state.accepted[provider===0?1:0]){setError('Conflit de capacité : aucun des deux créneaux n’est réservé. Le dernier accord n’est pas enregistré.');return;}
  setError('');dispatch({type:'accept',provider});
 }
 return <section className="mt-12 border-t border-line pt-6" aria-labelledby="collective-heading">
  <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="index-tag">03 · UNION SYNC / Démonstration</p><h2 id="collective-heading" className="mt-2 text-3xl font-extrabold uppercase tracking-tight">Réservation collective.</h2><p className="mt-3 max-w-2xl text-sm text-muted">Explorez les accords, les conflits et les agendas communs. Les deux professionnels sont fictifs. Aucun message, paiement ni réservation réelle n’est créé.</p></div><Users size={30} aria-hidden="true"/></div>
  <div className="mt-5 border border-line p-4 text-sm"><p className="font-bold">Connexion réelle : fermée</p><p className="mt-2 text-muted">{ownedSpace?'Espace personnel sélectionné.':'Aucun espace personnel sélectionné.'} {freeOffers} prestation{freeOffers===1?' gratuite':'s gratuites'} dans le catalogue privé de cet espace. Ces données ne sont pas envoyées à la simulation. Les permissions collectives et le moteur hébergé doivent être validés avant activation.</p></div>
  <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
   <Card className="space-y-4 overflow-hidden p-5"><img src="/images/universes/mariage.jpg" alt="" loading="lazy" className="-mt-5 -ml-5 h-28 w-[calc(100%+2.5rem)] max-w-none object-cover grayscale"/><p className="index-tag">01 / Intention</p>
    <Field label="Événement"><Input maxLength={160} value={title} disabled={locked} onChange={e=>setTitle(e.target.value)}/></Field>
    <div className="grid gap-3 sm:grid-cols-2"><Field label="Date"><Input type="date" value={date} disabled={locked} onChange={e=>setDate(e.target.value)}/></Field><Field label="Début"><Input type="time" value={start} disabled={locked} onChange={e=>setStart(e.target.value)}/></Field></div>
    <Field label="Durée commune"><Select value={duration} disabled={locked} onChange={e=>setDuration(e.target.value)}>{[30,60,90,120,180,240].map(n=><option key={n} value={n}>{n} minutes</option>)}</Select></Field>
    <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={state.conflict} disabled={state.status==='confirmed'||state.status==='cancelled'} onChange={e=>{setError('');dispatch({type:'conflict',value:e.target.checked})}}/>Simuler une indisponibilité</label>
    {state.status==='draft'&&<Button onClick={request}>Créer une demande fictive</Button>}
    {interval&&<p className="text-sm">{localDateLabel(interval.start)} · {localTimeLabel(interval.start)} – {localTimeLabel(interval.end)}</p>}
    <p className="text-xs text-muted">Fuseau : {Intl.DateTimeFormat().resolvedOptions().timeZone}. La simulation ne consulte aucun agenda réel.</p>
   </Card>
   <Card className="space-y-4 p-5"><p className="index-tag">02 / Accords et capacité</p><p role="status" className="text-xl font-bold">{status}</p>
   {providers.map((p,i)=><div key={p.name} className="flex flex-wrap items-center gap-3 border-t border-line pt-4"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-sand"><p.icon size={22} aria-hidden="true"/></div><div className="min-w-0 flex-1"><p className="font-bold">{p.name}</p><p className="text-xs text-muted">{p.detail} · {state.accepted[i]?'Accord donné':'Sans accord'}</p></div>{state.status==='requested'&&!state.accepted[i]&&<Button size="sm" variant="outline" onClick={()=>accept(i as 0|1)}>Simuler l’accord</Button>}</div>)}
   {error&&<p role="alert" className="border border-line p-3 text-sm">{error}</p>}
   <div className="border-t border-line pt-4"><p className="flex items-center gap-2 font-bold"><CalendarDays size={16}/> Projection des agendas</p><div className="mt-3 grid grid-cols-2 gap-3">{providers.map((p,i)=><div key={p.name} className="border border-line p-3"><p className="text-xs font-bold">{p.name}</p><p className={'mt-2 text-sm '+(allocations.some(index=>index===i)?'font-bold':'text-muted')}>{state.status==='confirmed'&&interval?localTimeLabel(interval.start)+' – '+localTimeLabel(interval.end):'Aucun créneau réservé'}</p></div>)}</div></div>
   <div className="flex flex-wrap gap-2">{(state.status==='requested'||state.status==='confirmed')&&<Button variant="outline" onClick={()=>{setError('');dispatch({type:'cancel'})}}>Annuler la demande fictive</Button>}<Button variant="outline" onClick={()=>{setError('');setInterval(null);dispatch({type:'reset'})}}>Réinitialiser</Button></div>
   </Card>
  </div>
 </section>;
}

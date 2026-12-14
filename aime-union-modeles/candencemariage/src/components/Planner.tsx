import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, CalendarDays, Check, CheckCheck, ChevronRight, Eye, EyeOff, Globe, ListChecks, LockKeyhole, MapPin, Pencil, Plus, Store, Trash2, UsersRound, Wallet } from 'lucide-react';
import type { Controls, Expense, Moment, Page, Task, Vendor } from '../lib/types';
import { attendance, couple, dateLabel, hour, money, sorted } from '../lib/common';
import { siteFor } from '../../shared/site.js';
import { Confirmation, Field, Modal, PrivateNote, Spinner, TimelineMoment } from './UI';
import { MomentDialog } from './Editor';
import { LivePreview } from './Previews';
import '../styles/planner.css';

export function Dashboard({ctrl}:{ctrl:Controls}) {
  const {w,go}=ctrl;const {details:d,planning:p,guests}=w;
  const {total}=attendance(guests);
  const stat=(icon:ReactNode,label:string,value:string,page:Page)=><button onClick={()=>go(page)} className="panel summary-tile"><span>{icon}{label}<ArrowRight/></span><strong>{value}</strong></button>;
  const days=Math.round((new Date(d.date+'T00:00:00').valueOf()-new Date().setHours(0,0,0,0))/86400000);
  return <main className="content planner">
    <div className="page-title"><h1>Vue d’ensemble</h1><button className="btn secondary" onClick={ctrl.openDetails}><Pencil/>Modifier le mariage</button></div>
    <div className="home-cover" style={d.cover?{backgroundImage:`linear-gradient(0deg, #0d0d0a94, transparent 82%),linear-gradient(90deg, #0c111263, transparent 48%),url("${d.cover}")`,backgroundPosition:d.cover==='/images/couverture.webp'?'50% 58%':'center'}:undefined}>
      {d.date && <p>{days>0?`J − ${days}`:days===0?'Jour J':`J + ${-days}`}</p>}<h2>{couple(d)||'Notre mariage'}</h2>
      {d.date && <span><CalendarDays/>{dateLabel(d.date)}</span>}{d.venue && <span><MapPin/>{d.venue}</span>}
    </div>
    <div className="summary-grid">
      {stat(<UsersRound/>,'Invités',`${total} présent${total>1?'s':''}`,'guests')}
      {stat(<Store/>,'Prestataires',`${p.vendors.filter(v=>v.booked).length} réservés`,'vendors')}
      {stat(<Wallet/>,'Budget restant',money(p.cap-p.expenses.reduce((n,x)=>n+x.amount,0)),'budget')}
      {stat(<ListChecks/>,'Tâches',`${p.tasks.filter(t=>!t.done).length} à faire`,'tasks')}
    </div>
    <div className="home-bottom"><section className="panel"><button className="panel-heading" onClick={()=>go('day')}><h2>Le jour J</h2><ArrowRight/></button>{sorted(w.moments).slice(0,4).map(m=><p key={m.id}><strong>{hour(m.time)}</strong> {m.name}</p>)}{!w.moments.length && <p>Ajoutez le premier moment de votre journée.</p>}</section>
      <section className="panel"><button className="panel-heading" onClick={()=>go('mini')}><h2>Notre mini-site</h2><Globe/></button><p>{w.publication.at?'Votre site est en ligne. Les liens personnels sont disponibles.':'Votre aperçu est prêt. Il ne sera partagé qu’après publication.'}</p><button className="btn primary mt-6" onClick={()=>go('mini')}>Voir le mini-site<ArrowRight/></button></section></div>
  </main>;
}
export function Day({ctrl}:{ctrl:Controls}){
  const {w,busy}=ctrl;const [current,setCurrent]=useState<Moment|null|undefined>();
  const [previewId,setPreviewId]=useState<string>();
  const visibleIds=new Set(siteFor(w).events.map(e=>e.id));
  async function commit(m?:Moment){const rest=w.moments.filter(item=>item.id!==(m?.id||current?.id));if(await ctrl.save({moments:sorted(m?[...rest,m]:rest)},'Jour J mis à jour'))setCurrent(undefined);}
  return <main className="content planner day-planner"><div className="page-title"><div><h1>Jour J</h1><p>{dateLabel(w.details.date)}</p></div>
      <div className="day-actions">
        <button className="btn secondary" onClick={()=>setPreviewId('')}><Globe/>Aperçu du mini-site</button>
        <button className="btn primary" onClick={()=>setCurrent(null)}><Plus/>Ajouter un moment</button>
      </div>
    </div>
    <div className="panel">{sorted(w.moments).map(m=><button key={m.id} className="day-item" onClick={()=>setCurrent(m)}>
      <TimelineMoment time={hour(m.time)||'—'} name={m.name} venue={m.atVenue?w.details.venue:m.venue}>
        {m.note && <small><LockKeyhole/>{m.note}</small>}
      </TimelineMoment>
      <span className="day-visibility">{visibleIds.has(m.id)?<Eye/>:<EyeOff/>}<span>{visibleIds.has(m.id)?'Sur le mini-site':'Masqué'}</span></span><Pencil/>
    </button>)}{!w.moments.length && <p className="empty">Ajoutez un premier moment à votre journée.</p>}</div>
    <p className="help mt-5">Vos modifications sont reprises dans le brouillon du mini-site. Les consignes privées ne sont jamais visibles par les invités.</p>
    {previewId!==undefined && <LivePreview draft={w} guests={w.guests} id={previewId} setId={setPreviewId} initial={window.innerWidth<720?'mobile':'desktop'} showProgram close={()=>setPreviewId(undefined)}/>}
    {current!==undefined && <MomentDialog mom={current||undefined} details={w.details} save={commit} remove={current?()=>commit():undefined} close={()=>setCurrent(undefined)} busy={busy}/>}
  </main>;
}
type RecordType='vendors'|'tasks'|'budget';
type Item = Vendor|Task|Expense;
const phaseLabel={before:'Avant le mariage',during:'Jour J',after:'Après le mariage'};
function newItem(kind:RecordType):Item {
  const id=crypto.randomUUID();
  if(kind==='vendors')return {id,name:'',job:'',phone:'',email:'',note:'',booked:false};
  if(kind==='tasks')return {id,name:'',due:'',phase:'before',done:false};
  return {id,name:'',amount:0,paid:false};
}
function RecordDialog({kind,initial,close,change,busy}:{kind:RecordType;initial?:Item;close:()=>void;change:(item:Item,remove?:boolean)=>void;busy:boolean}){
  const [item,set]=useState<Item>(()=>initial||newItem(kind));const [remove,setRemove]=useState(false);
  const label=kind==='vendors'?'le prestataire':kind==='tasks'?'la tâche':'la dépense';
  const [amount,setAmount]=useState('amount' in item && initial?String(item.amount):'');
  const submit=(e:FormEvent)=>{e.preventDefault();change('amount' in item?{...item,amount:Number(amount)}:item);};
  return <Modal title={initial?'Modifier '+label:kind==='vendors'?'Ajouter un prestataire':kind==='tasks'?'Ajouter une tâche':'Ajouter une dépense'} close={close}><form className="step-stack" onSubmit={submit}>
    <Field label={kind==='vendors'?'Nom':'Intitulé'} required value={item.name} onChange={name=>set({...item,name})}/>
    {'job' in item && <><Field label="Prestation" value={item.job} onChange={job=>set({...item,job})}/><Field label="E-mail" value={item.email} type="email" onChange={email=>set({...item,email})}/><Field label="Téléphone" value={item.phone} type="tel" onChange={phone=>set({...item,phone})}/><Field label="Consignes privées" rows={3} value={item.note} onChange={note=>set({...item,note})}/><label className="check-label"><input type="checkbox" checked={item.booked} onChange={e=>set({...item,booked:e.target.checked})}/>Réservation confirmée</label></>}
    {'amount' in item && <><Field label="Montant (€)" type="number" min="0" value={amount} onChange={setAmount} required/><label className="check-label"><input type="checkbox" checked={item.paid} onChange={e=>set({...item,paid:e.target.checked})}/>Dépense réglée</label></>}
    {'due' in item && <><label className="field">Période<select value={item.phase} onChange={e=>set({...item,phase:e.target.value as Task['phase']})}><option value="before">Avant le mariage</option><option value="during">Jour J</option><option value="after">Après le mariage</option></select></label><Field label="Échéance" value={item.due} type="date" onChange={due=>set({...item,due})}/><label className="check-label"><input type="checkbox" checked={item.done} onChange={e=>set({...item,done:e.target.checked})}/>Tâche terminée</label></>}
    <div className="form-actions">{initial && <button type="button" className="icon-btn red mr-auto" onClick={()=>setRemove(true)} aria-label="Supprimer"><Trash2/></button>}<button type="button" className="btn secondary" onClick={close}>Annuler</button><button className="btn primary" disabled={busy}>{busy && <Spinner/>}Enregistrer</button></div>
  </form>{remove && <Confirmation danger title={'Supprimer '+label+' ?'} text="Cette action est définitive." action="Supprimer" confirm={()=>change(item,true)} close={()=>setRemove(false)} busy={busy}/>}</Modal>;
}
export function Records({kind,ctrl}:{kind:RecordType;ctrl:Controls}) {
  const [current,setCurrent]=useState<Item|null|undefined>();const [cap,setCap]=useState<string>();const [filter,setFilter]=useState('');
  const p=ctrl.w.planning;const key=kind==='budget'?'expenses':kind;
  const items:Item[]=p[key];const total=p.expenses.reduce((n,x)=>n+x.amount,0);
  const title=kind==='vendors'?'Prestataires':kind==='tasks'?'Tâches':'Budget';
  async function change(item:Item,remove=false){
    const next=remove?items.filter(x=>x.id!==item.id):items.some(x=>x.id===item.id)?items.map(x=>x.id===item.id?item:x):[...items,item];
    if(await ctrl.save({planning:{...p,[key]:next}},remove?'Suppression enregistrée':'Modifications enregistrées'))setCurrent(undefined);
  }
  const shown=items.filter(x=>!filter || !('phase' in x) || x.phase===filter);
  return <main className="content planner">
    <div className={'page-title photo-title '+kind}><div><h1>{title}</h1>{kind==='tasks' && <p>{p.tasks.filter(x=>x.done).length} tâches terminées sur {p.tasks.length}</p>}</div>
      <button className="btn primary" onClick={()=>setCurrent(null)}><Plus/>{kind==='vendors'?'Ajouter un prestataire':kind==='tasks'?'Ajouter une tâche':'Ajouter une dépense'}</button>
    </div>
    {kind==='budget' && <div className="budget-totals panel"><button onClick={()=>setCap(String(p.cap))}>Budget prévu<span>{money(p.cap)}<Pencil/></span></button><div>Engagé<span>{money(total)}</span></div><div>Payé<span>{money(p.expenses.reduce((n,x)=>n+(x.paid?x.amount:0),0))}</span></div><div>Disponible<span className={p.cap<total?'red':''}>{money(p.cap-total)}</span></div></div>}
    {kind==='tasks' && <div className="subtabs phase-filters"><button aria-pressed={!filter} onClick={()=>setFilter('')}>Toutes</button>{Object.entries(phaseLabel).map(([k,v])=><button key={k} aria-pressed={filter===k} onClick={()=>setFilter(k)}>{v}</button>)}</div>}
    <div className="panel">{shown.map(item=><div key={item.id} className="record">
      {'done' in item && <button onClick={()=>change({...item,done:!item.done})} role="checkbox" aria-checked={item.done} disabled={ctrl.busy} aria-label={'Terminer '+item.name} className="task-done">{item.done && <Check/>}</button>}
      <button className="record-inner" onClick={()=>setCurrent(item)}>
        <span className={'record-title '+('done' in item && item.done?'done-title':'')}>{item.name}
          {'job' in item && <small>{item.job}</small>}{'phase' in item && <small>{phaseLabel[item.phase]}</small>}
        </span>
        {'job' in item && <><span className="record-contact">{item.phone}<small>{item.email}</small></span><span className={'tag '+(item.booked?'yes':'')}>{item.booked?'Réservé':'À confirmer'}</span></>}
        {'amount' in item && <><strong>{money(item.amount)}</strong><span className={'tag '+(item.paid?'yes':'')}>{item.paid?'Réglé':'À payer'}</span></>}
        {'due' in item && <span className="record-due">{item.done?<CheckCheck/>:dateLabel(item.due,false)}</span>}
        <ChevronRight/>
      </button>
    </div>)}{!shown.length && <p className="empty">Aucun élément pour le moment.</p>}</div>
    <div className="mt-5"><PrivateNote>Cette rubrique est privée et n’apparaît jamais sur le mini-site.</PrivateNote></div>
    {current!==undefined && <RecordDialog kind={kind} initial={current||undefined} close={()=>setCurrent(undefined)} change={change} busy={ctrl.busy}/>}
    {cap!==undefined && <Modal title="Budget prévu" close={()=>setCap(undefined)}><form className="step-stack" onSubmit={async e=>{e.preventDefault();if(await ctrl.save({planning:{...p,cap:Number(cap)}},'Budget mis à jour'))setCap(undefined);}}><Field label="Enveloppe totale (€)" type="number" min="0" value={cap} onChange={setCap} required/><button className="btn primary" disabled={ctrl.busy}>Enregistrer</button></form></Modal>}
  </main>;
}

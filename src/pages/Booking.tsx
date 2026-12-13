import {openPortal} from '../lib/toolPortal';
import {useState} from 'react';
import BookingIntake from '../components/BookingIntake';
import {Link,useSearchParams} from 'react-router-dom';
import {CalendarDays,Plus} from 'lucide-react';
import {useSpaces} from '../contexts/SpacesContext';
import {apiSend} from '../lib/api';
import {Button,Card,Field,Input,Select,Textarea,Spinner,ErrorState} from '../components/ui';
import {localTimeLabel,localDateLabel} from '../lib/timePresentation';
import {PROFESSIONS} from '../lib/professionRegistry';
import {bookingTemplates,localBookingWindows} from '../lib/bookingTemplates';
type Offer={title:string;description:string;location:string;duration:number;pricing:'fixed'|'free'|'quote';priceCents:number|null};
type Draft={id:number|null;title:string;description:string;location:string;duration:string;pricing:Offer['pricing'];price:string};
type Slot={start:string;end:string};
type Candidate=Slot&{day:string;windowStart:string;windowEnd:string};
const empty=():Draft=>({id:null,title:'',description:'',location:'',duration:'60',pricing:'quote',price:''});
const dateKey=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const priceLabel=(o:Offer)=>o.pricing==='free'?'Gratuit':o.pricing==='quote'?'Sur devis':new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format((o.priceCents||0)/100);
export default function Booking({workspaceMode=false}:{workspaceMode?:boolean}){
 const {data,loading,error,activeSpace,refresh,setActiveSpace}=useSpaces();const [params,setParams]=useSearchParams();
 const [space,setSpace]=useState(params.get('space')||'');
 const [draft,setDraft]=useState<Draft|null>(null);
 const [professionChoice,setProfession]=useState<{space:number|undefined;value:string}|null>(null);
 const [days,setDays]=useState(1);
 const [offerId,setOfferId]=useState<number|null>(null);
 const [date,setDate]=useState(()=>dateKey(new Date(Date.now()+86400000)));
 const [from,setFrom]=useState('09:00'),[to,setTo]=useState('18:00');
 const [slots,setSlots]=useState<Candidate[]|null>(null),[chosen,setChosen]=useState<Candidate|null>(null);
 const [busy,setBusy]=useState(false),[issue,setIssue]=useState(''),[notice,setNotice]=useState('');
 const owned=data?.workspaces||[];
 const target=owned.find(s=>String(s.id)===(space||String(activeSpace?.id||'')))||(!space?owned[0]:undefined);
 const configured=(target?.branding?.profession as {id?:string}|undefined)?.id;
 const requested=params.get('profession');
 const profession=professionChoice?.space===target?.id&&professionChoice!==null?professionChoice.value:PROFESSIONS.find(p=>p.id===requested)?.id||PROFESSIONS.find(p=>p.id===configured)?.id||'';
 const offers=(data?.publications||[]).filter(p=>p.workspace_id===target?.id&&p.kind==='booking-offer'&&p.visibility==='private'&&p.content.version===1&&p.content.offer&&typeof p.content.offer==='object').map(p=>({id:p.id,offer:p.content.offer as Offer}));
 const selected=offers.find(p=>p.id===offerId);
 const reset=()=>{setSlots(null);setChosen(null);setIssue('');setNotice('')};
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setIssue('');setNotice('');try{await fn()}catch(e){setIssue(e instanceof Error?e.message:'Action impossible.')}finally{setBusy(false)}}
 function save(){if(!target||!draft)return;void run(async()=>{const price=draft.price.trim().replace(',','.');if(draft.pricing==='fixed'&&!/^\d+(\.\d{1,2})?$/.test(price))throw Error('Indiquez un montant en euros, avec deux décimales au maximum.');await apiSend('/api/universe','POST',{action:'booking-offer',operation:'save',workspace_id:target.id,id:draft.id,offer:{title:draft.title,description:draft.description,location:draft.location,duration:Number(draft.duration),pricing:draft.pricing,priceCents:draft.pricing==='fixed'?Math.round(Number(price)*100):null}});setDraft(null);setOfferId(null);setSlots(null);setChosen(null);await refresh();setNotice('Prestation privée enregistrée.')})}
 function calculate(){if(!target||!selected)return;setSlots(null);setChosen(null);void run(async()=>{const windows=localBookingWindows(date,from,to,days).filter(w=>Date.parse(w.windowEnd)>Date.now());if(!windows.length)throw Error('Choisissez une période future.');const candidates:Candidate[]=[];for(const w of windows){const result=await apiSend<{slots:Slot[]}>('/api/universe','POST',{action:'booking-slots',workspace_id:target.id,id:selected.id,windowStart:w.windowStart,windowEnd:w.windowEnd});candidates.push(...result.slots.map(s=>({...s,...w})))}setSlots(candidates)})}

 if(loading)return <div className="p-12"><Spinner/></div>;
 if(error)return <ErrorState message={error} onRetry={refresh}/>;
 return <main className="mx-auto max-w-[1300px] px-5 py-10 sm:px-8">
 {!workspaceMode&&<header className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4"><Link to="/espaces" className="text-sm font-bold">UNION · Mes espaces</Link><div className="flex gap-4"><Link to="/relations" className="text-sm font-semibold">Mes relations</Link><Link to="/agenda-personnel" className="text-sm font-semibold">Mon agenda →</Link></div></header>}
 <div className="my-8">{!workspaceMode&&<><p className="index-tag">Atelier privé · Planification</p><h1 className="mt-3 text-5xl font-extrabold uppercase tracking-tight sm:text-7xl">Booking.</h1></>}<p className="mt-5 max-w-2xl text-muted">Une prestation, une durée, un créneau. Préparez vos rendez-vous à partir de votre agenda commun. Ce pilote ne réserve rien auprès de tiers.</p></div>
 <Field label="Espace de travail"><Select disabled={busy} value={target?String(target.id):''} onChange={e=>{const value=e.target.value;setSpace(value);setProfession(null);const next=new URLSearchParams(params);if(value){next.set('space',value);setActiveSpace(Number(value))}else next.delete('space');next.delete('profession');setParams(next,{replace:true});setDraft(null);setOfferId(null);reset()}}><option value="">Choisir un espace</option>{owned.map(s=><option key={s.id} value={String(s.id)}>{s.title}</option>)}</Select></Field>
 {issue&&<p role="alert" className="my-4 border border-line p-4 text-sm">{issue}</p>}{notice&&<p role="status" className="my-4 border border-line p-4 text-sm">{notice}</p>}
 {!target?<p className="py-8 text-muted">Créez ou sélectionnez un espace dont vous êtes propriétaire.</p>:<div className="mt-10 grid items-start gap-8 lg:grid-cols-2">
 <section><div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5"><h2 className="text-2xl font-bold">01 · Mes prestations</h2><Button disabled={busy} icon={<Plus size={15}/>} onClick={()=>{setDraft(empty());reset()}}>Ajouter</Button></div>
 <div className="mt-5 border border-line p-4"><Field label="Partir d’un métier"><Select disabled={busy} value={profession} onChange={e=>setProfession({space:target?.id,value:e.target.value})}><option value="">Choisir un métier</option>{[...new Set(PROFESSIONS.map(p=>p.family))].map(f=><optgroup key={f} label={f}>{PROFESSIONS.filter(p=>p.family===f).map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</optgroup>)}</Select></Field><p className="mt-2 text-xs text-muted">Modèles éditoriaux : aucun prix, créneau ou professionnel réel n’est associé.</p><div className="mt-3 flex flex-wrap gap-2">{bookingTemplates(profession).map(title=><Button key={title} size="sm" variant="outline" disabled={busy||!!draft} onClick={()=>{setDraft({...empty(),title,duration:''});reset()}}>{title} +</Button>)}</div></div>
 {draft&&<Card className="my-5 space-y-4 p-5"><h3 className="font-bold">{draft.id?'Modifier':'Nouvelle prestation'}</h3>
 <Field label="Intitulé"><Input disabled={busy} maxLength={120} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></Field>
 <Field label="Description"><Textarea disabled={busy} maxLength={2000} rows={3} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></Field>
 <div className="grid gap-3 sm:grid-cols-2"><Field label="Durée (minutes)"><Select disabled={busy} value={draft.duration} onChange={e=>setDraft({...draft,duration:e.target.value})}><option value="" disabled>Choisir la durée</option>{Array.from({length:48},(_,i)=>(i+1)*15).map(n=><option key={n}>{n}</option>)}</Select></Field><Field label="Tarification"><Select disabled={busy} value={draft.pricing} onChange={e=>setDraft({...draft,pricing:e.target.value as Offer['pricing']})}><option value="quote">Sur devis</option><option value="fixed">Prix fixe</option><option value="free">Gratuit</option></Select></Field></div>
 {draft.pricing==='fixed'&&<Field label="Prix en euros"><Input disabled={busy} inputMode="decimal" value={draft.price} onChange={e=>setDraft({...draft,price:e.target.value})}/></Field>}
 <Field label="Lieu ou modalité"><Input disabled={busy} maxLength={300} value={draft.location} onChange={e=>setDraft({...draft,location:e.target.value})}/></Field>
 <div className="flex flex-wrap gap-2"><Button loading={busy} onClick={save}>Enregistrer</Button><Button disabled={busy} variant="outline" onClick={()=>setDraft(null)}>Annuler</Button></div></Card>}
 <div className="mt-5 border-t border-line">{offers.map(({id,offer:o})=><article key={id} className="border-b border-line py-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="text-xl font-bold break-words">{o.title}</h3><p className="mt-1 text-sm text-muted">{o.duration} min · {priceLabel(o)}</p></div><Button size="sm" disabled={busy} variant={offerId===id?'primary':'outline'} onClick={()=>{setOfferId(id);reset()}}>Choisir</Button></div>{o.description&&<p className="mt-3 whitespace-pre-line text-sm text-muted">{o.description}</p>}{o.location&&<p className="mt-2 text-sm">{o.location}</p>}<div className="mt-4 flex flex-wrap gap-3"><Button size="sm" variant="outline" disabled={busy} onClick={()=>openPortal('/fusion?space='+target?.id+'&offer='+id)}>FUSION</Button><Button size="sm" variant="outline" disabled={busy} onClick={()=>{setDraft({id,title:o.title,description:o.description,location:o.location,duration:String(o.duration),pricing:o.pricing,price:o.priceCents==null?'':String(o.priceCents/100)});reset()}}>Modifier</Button><Button size="sm" variant="outline" disabled={busy} onClick={()=>{if(window.confirm('Supprimer cette prestation ? Les rendez-vous déjà enregistrés restent dans votre agenda.'))void run(async()=>{await apiSend('/api/universe','POST',{action:'booking-offer',operation:'delete',workspace_id:target.id,id,confirmed:true});setOfferId(null);setDraft(null);setSlots(null);setChosen(null);await refresh()})}}>Supprimer</Button></div></article>)}{!offers.length&&<p className="py-6 text-sm text-muted">Ajoutez votre première prestation : concert, cours, rendez-vous, atelier ou intervention.</p>}</div></section>
 <section className="border-t border-line pt-5"><h2 className="text-2xl font-bold">02 · Trouver un créneau</h2>
 <p className="mt-3 text-sm text-muted">Fuseau : {Intl.DateTimeFormat().resolvedOptions().timeZone}. La plage choisie est une hypothèse de travail, pas une disponibilité publiée.</p>
 {!selected?<p className="my-6 border border-line p-5 text-sm">Sélectionnez une prestation à gauche.</p>:<><div className="my-5 border border-line p-5"><p className="font-bold">{selected.offer.title}</p><p className="mt-2 text-sm text-muted">{selected.offer.duration} min · {priceLabel(selected.offer)}</p></div>
 <div className="grid gap-3 sm:grid-cols-2"><Field label="Date" className="sm:col-span-2"><Input type="date" disabled={busy} value={date} onChange={e=>{setDate(e.target.value);reset()}}/></Field><Field label="À partir de"><Input type="time" disabled={busy} value={from} onChange={e=>{setFrom(e.target.value);reset()}}/></Field><Field label="Jusqu’à"><Input type="time" disabled={busy} value={to} onChange={e=>{setTo(e.target.value);reset()}}/></Field></div>
 <Field label="Période à comparer" className="mt-3"><Select disabled={busy} value={days} onChange={e=>{setDays(Number(e.target.value));reset()}}><option value={1}>1 jour</option><option value={3}>3 jours</option><option value={7}>7 jours</option></Select></Field><p className="mt-2 text-xs text-muted">Les mêmes horaires sont recherchés chaque jour, à partir de la date choisie.</p><Button className="mt-4" loading={busy} icon={<CalendarDays size={15}/>} onClick={calculate}>Calculer les créneaux</Button>
 {slots&&<div className="mt-6"><p className="mb-3 text-sm font-bold">{slots.length} créneaux possibles dans l’agenda personnel</p>{[...new Set(slots.map(s=>s.day))].map(day=><div key={day} className="mb-5"><h3 className="mb-2 text-sm font-bold">{localDateLabel(slots.find(s=>s.day===day)!.start)}</h3><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{slots.filter(s=>s.day===day).map(s=><button type="button" disabled={busy} key={s.start} aria-pressed={chosen?.start===s.start} className={'border border-line p-3 text-left '+(chosen?.start===s.start?'bg-ink text-white':'hover:bg-sand')} onClick={()=>setChosen(s)}><span className="block text-2xl font-extrabold tabular-nums">{localTimeLabel(s.start)}</span><span className="text-xs">→ {localTimeLabel(s.end)}</span></button>)}</div></div>)}{!slots.length&&<p className="text-sm text-muted">Aucun créneau dans cette plage. Modifiez la date ou les horaires.</p>}</div>}
 {chosen&&<Card className="mt-5 p-5"><h3 className="font-bold">Ajouter à mon agenda privé</h3><p className="mt-2 text-sm">{localDateLabel(chosen.start)} · {localTimeLabel(chosen.start)} – {localTimeLabel(chosen.end)}</p><p className="mt-3 text-xs text-muted">Créneau indicatif. L’admission atomique est en validation ; aucun ajout automatique à l’agenda n’est effectué.</p><Link className="mt-4 inline-block text-sm font-semibold underline" to={'/agenda-personnel?space='+target.id}>Consulter mon agenda</Link></Card>}
 </>}
 <p className="mt-8 border-t border-line pt-4 text-xs leading-relaxed text-muted">Seuls les événements datés de l’agenda personnel sont pris en compte, pas les missions mariage ni les calendriers externes. Une heure de fin manquante bloque par prudence les 24 heures qui suivent le début. Aucun tarif n’est facturé.</p>
 </section></div>}
 {target&&<BookingIntake key={target.id} workspace={target.id} slug={target.slug}/>}
 <Card className="mt-8 p-5"><h2 className="font-bold">Engagements collectifs</h2><p className="mt-2 text-sm text-muted">La réservation collective et le registre d’engagements ne sont pas encore ouverts. Vos prestations, demandes et créneaux privés restent disponibles.</p></Card>
 </main>;
}

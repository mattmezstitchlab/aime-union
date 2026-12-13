import {useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight,Clock,MapPin} from 'lucide-react';
import type {PersonalAgendaEntry} from '../contexts/SpacesContext';
import LiveTeam from './LiveTeam';
import {liveDay} from '../lib/liveDay';
import {localTimeLabel} from '../lib/timePresentation';
import {Button,Card} from './ui';
const key=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export default function LiveConductor({rows,initialDay,onEdit,canEdit}:{rows:PersonalAgendaEntry[];initialDay?:string;onEdit:(r:PersonalAgendaEntry)=>void;canEdit:(r:PersonalAgendaEntry)=>boolean}){
 const [day,setDay]=useState(initialDay||key(new Date())),[now,setNow]=useState(Date.now);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(timer)},[]);
 const moments=liveDay(day,rows,now),current=moments.filter(m=>m.status==='current'),next=moments.find(m=>m.status==='next');
 const step=(delta:number)=>{const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+delta);setDay(key(d))};
 const labels:Record<string,string>={past:'Horaire écoulé',current:'Créneau en cours',next:'À venir',unknown:'Fin inconnue'};
 return <section aria-label="UNION LIVE" className="min-w-0 space-y-4">
 <Card className="p-5"><p className="index-tag">UNION LIVE · Conducteur</p><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-3xl font-bold tabular-nums">{new Date(now).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</h2><Button variant="outline" onClick={()=>setDay(key(new Date()))}>Aujourd’hui</Button></div><div className="mt-4 flex flex-wrap items-center gap-2"><Button variant="outline" onClick={()=>step(-1)} aria-label="Jour précédent"><ChevronLeft size={18}/></Button><input aria-label="Date du conducteur" type="date" className="min-h-11 min-w-0 rounded border border-line p-2 text-base" value={day} onChange={e=>{if(e.target.value){try{liveDay(e.target.value,[],now);setDay(e.target.value)}catch{}}}}/><Button variant="outline" onClick={()=>step(1)} aria-label="Jour suivant"><ChevronRight size={18}/></Button></div><p className="mt-3 text-sm text-muted">Lecture des rendez-vous existants · fuseau du navigateur. Les états sont calculés par horaire, pas par présence réelle.</p></Card>
 <div className="grid gap-3 sm:grid-cols-2"><Card className="p-4"><p className="text-sm text-muted">Créneaux en cours</p>{current.length?current.map(m=><p key={m.row.id} className="mt-2 text-lg font-bold">{m.row.title}</p>):<p className="mt-2">Aucun</p>}</Card><Card className="p-4"><p className="text-sm text-muted">Prochain moment</p><p className="mt-2 text-lg font-bold">{next?localTimeLabel(next.row.starts_at)+' · '+next.row.title:'Aucun moment à venir ce jour'}</p></Card></div>
 <div className="divide-y divide-line border border-line">{moments.length?moments.map(m=><article key={m.row.id} className="grid min-w-0 gap-3 p-4 sm:grid-cols-[110px_minmax(0,1fr)_auto]"><div className="tabular-nums"><p className="text-2xl font-bold">{localTimeLabel(m.row.starts_at)}</p><p className="text-sm text-muted">{m.end===null?'Fin inconnue':localTimeLabel(m.row.ends_at)}</p></div><div className="min-w-0"><p className="text-sm font-semibold">{labels[m.status]}</p><h3 className="mt-1 break-words text-xl font-bold">{m.row.title}</h3>{m.row.location&&<p className="mt-2 flex items-center gap-2 text-sm"><MapPin size={16}/>{m.row.location}</p>}{m.overlap&&<p className="mt-2 text-sm font-semibold">Chevauchement horaire · à vérifier</p>}<LiveTeam row={m.row}/></div>{canEdit(m.row)&&<Button variant="outline" onClick={()=>onEdit(m.row)}>Modifier</Button>}</article>):<div className="p-8 text-center text-sm text-muted"><Clock className="mx-auto mb-3"/>Aucun moment enregistré pour cette journée.</div>}</div>
 </section>
}

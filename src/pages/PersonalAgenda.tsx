import {canEditAgenda} from '../lib/agendaEdit';
import {pulseDraftStart} from '../lib/pulseTime';
import { useState,useEffect,useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, Plus } from 'lucide-react';
import {linkedAgendaRequest} from '../lib/agendaCausal';
import {liveInstrument} from '../lib/liveCatalogue';
import LiveConductor from '../components/LiveConductor';
import GridTime from '../components/GridTime';
import {TimeRow} from '../components/TimeRow';
import {localDateLabel,localTimeLabel} from '../lib/timePresentation';
import { useSpaces, type PersonalAgendaEntry } from '../contexts/SpacesContext';
import type {IntakeRecord} from '../lib/intakeTypes';
import {intakeDeadlines,intakeRecords} from '../../api/_intake.js';
import { apiSend } from '../lib/api';
import { Button, Card, Field, Input, Select, Spinner, ErrorState, useToast } from '../components/ui';

const local = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,16);
};
type Draft = { id: number | null; title: string; workspace: string; start: string; end: string; location: string };

export default function PersonalAgenda({workspaceMode=false,embeddedSpaceId,initialView}:{workspaceMode?:boolean;embeddedSpaceId?:number;initialView?:string}) {
  const { data, loading, error, activeSpace, refresh } = useSpaces();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const requestedSpace = params.get('space');
  const requestedUniverse=params.get('univers');
  const [filter, setFilter] = useState(embeddedSpaceId?String(embeddedSpaceId):workspaceMode&&activeSpace?String(activeSpace.id):requestedSpace && /^\d+$/.test(requestedSpace) ? requestedSpace : 'all');
  const [view,setView] = useState(initialView || params.get('view') || 'agenda');
  const [month,setMonth] = useState(()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),1);});
  const [draft, setDraft] = useState<Draft | null>(null);
  const consumed=useRef('');
  const requestedDay=params.get('day')||'';
  const [day,setDay]=useState('');
  const [busy, setBusy] = useState(false);
  const [issue, setIssue] = useState('');
  const owned = (data?.workspaces || []).filter(s=>embeddedSpaceId===undefined||s.id===embeddedSpaceId);
  const matching=owned.filter(s=>s.universe===requestedUniverse);
  useEffect(()=>{if(!workspaceMode&&requestedUniverse&&!requestedSpace&&matching.length===1)setFilter(String(matching[0].id))},[workspaceMode,requestedUniverse,requestedSpace,matching.length,matching[0]?.id]);
  const target = owned.find(s=>String(s.id)===filter);
  const allowedViews = ['agenda','grid','live',...(target?.instruments?.includes('one-view:calendar@1.1.0')?['calendar']:[]),...(target?.instruments?.includes('one-view:timeline@1.0.0')?['timeline']:[])];
  const mode = allowedViews.includes(view)?view:'agenda';
  const dateKey = (d:Date)=> d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const rowDay = (r:PersonalAgendaEntry)=>r.starts_at&&Number.isFinite(Date.parse(r.starts_at))?dateKey(new Date(r.starts_at)):'';
  const monthDays = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const pad = (month.getDay()+6)%7;
  const rows = (data?.agenda || []).filter(row => (embeddedSpaceId===undefined||row.workspace_id===embeddedSpaceId)&&(filter === 'all' || (filter === 'personal' ? row.workspace_id == null : String(row.workspace_id) === filter))).slice()
    .sort((a,b)=>(a.starts_at || '9999').localeCompare(b.starts_at || '9999'));
  useEffect(()=>{if(workspaceMode||loading||error||data?.agendaError)return;const key=params.toString();if(consumed.current===key)return;consumed.current=key;try{if(requestedDay&&pulseDraftStart(requestedDay,0))setDay(requestedDay);else setDay('');const value=params.get('start')||'';if(params.get('new')==='1'&&/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$/.test(value)){const minutes=Number(value.slice(11,13))*60+Number(value.slice(14,16));if(pulseDraftStart(value.slice(0,10),minutes)===value){setDraft(d=>d||{id:null,title:'',workspace:'',start:value,end:'',location:''});setView('agenda')}}}catch{}},[params,requestedDay,workspaceMode,loading,error,data?.agendaError]);
  const shownRows=day?rows.filter(r=>{const a=Date.parse(r.starts_at||''),b=Date.parse(r.ends_at||'');const from=new Date(day+'T00:00:00'),to=new Date(from);to.setDate(to.getDate()+1);return Number.isFinite(a)&&a<+to&&(Number.isFinite(b)&&b>a?b>+from:a>=+from)}):rows;
  const deadlines=intakeDeadlines(data?.publications||[],owned.map(s=>s.id),filter) as IntakeRecord[];
  const requests=intakeRecords(data?.publications||[],owned.map(s=>s.id)) as IntakeRecord[];
  const linkedRequest=(row:PersonalAgendaEntry)=>linkedAgendaRequest(row,requests);
  const editable = (row: PersonalAgendaEntry) => canEditAgenda(row,owned);
  const openNew = () => {
    setIssue('');
    setDraft({id:null,title:'',workspace:filter === 'personal' ? '' : filter !== 'all' ? filter : owned.some(x => x.id === activeSpace?.id) ? String(activeSpace?.id) : '',start:'',end:'',location:''});
  };
  async function save() {
    if (!draft || busy) return;
    if(embeddedSpaceId!==undefined&&draft.workspace!==String(embeddedSpaceId)){setIssue('Espace hors contexte.');return;}
    setIssue('');
    const start = new Date(draft.start), end = draft.end ? new Date(draft.end) : null;
    if (!draft.title.trim() || !Number.isFinite(start.getTime()) || (end && (!Number.isFinite(end.getTime()) || end < start))) {
      setIssue('Renseignez le titre, le début et une fin postérieure au début.'); return;
    }
    setBusy(true);
    try {
      await apiSend('/api/universe','POST',{action:'agenda-personal',operation:draft.id ? 'update':'create',id:draft.id,
        title:draft.title,workspace_id:draft.workspace ? Number(draft.workspace):null,
        starts_at:start.toISOString(),ends_at:end?.toISOString() || null,location:draft.location});
      setDraft(null);
      toast('Événement privé enregistré.');
      await refresh();
    } catch (e) { setIssue(e instanceof Error ? e.message : 'Enregistrement impossible.'); }
    finally { setBusy(false); }
  }
  async function remove(row: PersonalAgendaEntry) {
    if (busy || !window.confirm('Supprimer ce rendez-vous privé ?')) return;
    setBusy(true);setIssue('');
    try {
      await apiSend('/api/universe','POST',{action:'agenda-personal',operation:'delete',id:row.id,confirmed:true});
      if (draft?.id === row.id) setDraft(null);
      toast('Événement supprimé.');await refresh();
    } catch (e) { setIssue(e instanceof Error ? e.message : 'Suppression impossible.'); }
    finally { setBusy(false); }
  }
  const Wrapper=embeddedSpaceId===undefined?'main':'section';
  return <Wrapper className={embeddedSpaceId===undefined?'mx-auto max-w-[1300px] px-5 py-10 sm:px-8':'min-w-0 py-2'}>
    {!workspaceMode&&<div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
      <Link to="/espaces" className="text-sm font-semibold">UNION · Mes espaces</Link>
      <div className="flex flex-wrap gap-4"><Link to="/booking" className="text-sm font-semibold">Booking</Link><Link to="/plus" className="text-sm font-semibold">+ Studio ONE</Link></div>
    </div>}
    <div className="my-8 flex flex-wrap items-end justify-between gap-3">
      {!workspaceMode&&<div><p className="text-xs uppercase tracking-widest text-muted">Une identité · Plusieurs univers</p><h1 className="mt-2 text-4xl font-extrabold uppercase tracking-tight">Mon agenda</h1></div>}
      <Button disabled={busy || loading || !!error || !!data?.agendaError} icon={<Plus size={15}/>} onClick={openNew}>Nouveau rendez-vous</Button>
    </div>
    <p className="mb-5 text-sm text-muted">Les rendez-vous privés de votre compte. Affichage dans le fuseau de votre navigateur : {Intl.DateTimeFormat().resolvedOptions().timeZone}. Les missions de mariage conservent leur agenda existant.</p>
    {requestedUniverse&&!workspaceMode&&<div className="mb-4 border border-line p-4"><p className="font-semibold">Atelier LIVE · {requestedUniverse}</p><p className="mt-1 text-sm text-muted">{matching.length?'Choisissez votre espace dans cet univers.':'Aucun espace de cet univers dans votre compte. Créez un espace ou choisissez une activité existante.'}</p>{!matching.length&&<Link className="mt-2 inline-block font-semibold underline" to={'/espaces?univers='+encodeURIComponent(requestedUniverse)+'&creer=1'}>Créer un espace</Link>}</div>}
    {embeddedSpaceId===undefined&&<Field label="Univers">
      <Select value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="all">Tous mes univers</option><option value="personal">Personnel, sans espace</option>
        {owned.map(space=><option key={space.id} value={String(space.id)}>{space.title}</option>)}
      </Select>
    </Field>}
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {allowedViews.map(v=><Button key={v} size="sm" variant={mode===v?'primary':'outline'} onClick={()=>setView(v)}>{({agenda:'Agenda',grid:'GRID TIME',live:'LIVE · Jour J',calendar:'Calendrier',timeline:'Timeline'} as Record<string,string>)[v]}</Button>)}
      <Button size="sm" variant="outline" disabled={busy||loading} onClick={()=>refresh()}>Actualiser</Button>
    </div>
    {day&&<div className="mt-4 flex items-center justify-between gap-2 border border-line p-3 text-sm"><span>Journée : {day.split('-').reverse().join('/')}</span><Button variant="outline" size="sm" onClick={()=>setDay('')}>Toutes les dates</Button></div>}
    {issue && <p className="my-4 border border-line p-3 text-sm" role="alert">{issue}</p>}
    {draft && <div id={embeddedSpaceId===undefined?"union-agenda-draft":"union-agenda-draft-"+embeddedSpaceId}><Card className="my-5 p-5">
      <h2 className="mb-4 font-bold">{draft.id ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous privé'}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Titre"><Input disabled={busy} maxLength={200} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></Field>
        <Field label="Espace"><Select disabled={embeddedSpaceId!==undefined||busy||rows.some(r=>r.id===draft.id&&r.source==='intake-manual')} value={draft.workspace} onChange={e=>setDraft({...draft,workspace:e.target.value})}>{embeddedSpaceId===undefined&&<option value="">Personnel</option>}{owned.map(s=><option key={s.id} value={String(s.id)}>{s.title}</option>)}</Select></Field>
        <Field label="Début"><Input disabled={busy} type="datetime-local" value={draft.start} onChange={e=>setDraft({...draft,start:e.target.value})}/></Field>
        <Field label="Fin (facultative)"><Input disabled={busy} type="datetime-local" value={draft.end} onChange={e=>setDraft({...draft,end:e.target.value})}/></Field>
        <Field label="Lieu (facultatif)"><Input disabled={busy} maxLength={300} value={draft.location} onChange={e=>setDraft({...draft,location:e.target.value})}/></Field>
      </div>
      <div className="mt-4 flex gap-2"><Button loading={busy} onClick={save}>Enregistrer</Button><Button disabled={busy} variant="outline" onClick={()=>{setDraft(null);setIssue('')}}>Annuler</Button></div>
    </Card></div>}
    {!loading&&!error&&<section className="mt-6 border border-line p-5"><h2 className="text-xl font-bold">Échéances de suivi</h2><p className="mt-2 text-xs text-muted">Issues des demandes Booking, en lecture directe. Elles ne bloquent pas les créneaux.</p>{deadlines.length?<div className="mt-4 divide-y divide-line">{deadlines.map(d=><div key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-xs font-semibold">{d.due.split('-').reverse().join('/')} · {owned.find(s=>s.id===d.workspace_id)?.title}</p><p className="font-bold">{d.nextAction}</p><p className="text-sm text-muted">{d.title}</p></div><Link className="text-sm font-semibold underline" to={'/booking?space='+d.workspace_id+'#suivi'}>Ouvrir la demande</Link></div>)}</div>:<p className="mt-3 text-sm text-muted">Aucune échéance de suivi dans cette sélection.</p>}</section>}
    <div className="mt-6">
      {loading ? <Spinner /> : error || data?.agendaError ? <ErrorState message={error || data?.agendaError || 'Lecture impossible.'} onRetry={refresh}/> :
        mode==='live' ? <LiveConductor key={params.get('live')||'conductor'} initialDisplay={liveInstrument(params.get('live'))} spaceId={target?.id??null} rows={rows} initialDay={day} onEdit={row=>{if(!editable(row))return;setIssue('');setDraft({id:row.id,title:row.title,workspace:row.workspace_id==null?'':String(row.workspace_id),start:local(row.starts_at),end:local(row.ends_at),location:row.location||''});requestAnimationFrame(()=>document.getElementById(embeddedSpaceId===undefined?'union-agenda-draft':'union-agenda-draft-'+embeddedSpaceId)?.scrollIntoView({block:'start'}))}} canEdit={editable}/> : mode==='grid' ? <GridTime rows={rows} deadlines={deadlines} requests={requests} spaces={owned}/> : mode==='calendar' ? <Card className="p-4">
          <div className="flex items-center justify-between gap-2 pb-4">
            <Button size="sm" variant="outline" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}>←</Button>
            <h2 className="font-bold capitalize">{new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(month)}</h2>
            <Button size="sm" variant="outline" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}>→</Button>
          </div>
          <div className="grid grid-cols-7 border-l border-t border-line">
            {['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(d=><div key={d} className="border-b border-r border-line p-2 text-xs font-semibold">{d}</div>)}
            {Array.from({length:pad},(_,i)=><div key={'pad'+i} className="min-h-20 border-b border-r border-line bg-sand"/>)}
            {Array.from({length:monthDays},(_,i)=>{const d=i+1;const key=dateKey(new Date(month.getFullYear(),month.getMonth(),d));return <div key={d} className="min-h-20 min-w-0 border-b border-r border-line p-1 sm:p-2">
              <p className="text-sm font-bold tabular-nums sm:text-lg">{d}</p>{rows.filter(r=>rowDay(r)===key).map(r=><div key={r.id} className="mt-1 break-words border border-line p-1 text-[10px] sm:text-xs"><p className="font-bold tabular-nums">{localTimeLabel(r.starts_at)}</p><p>{r.title}</p></div>)}
            </div>})}
          </div>
          {rows.some(r=>!rowDay(r))&&<p className="mt-3 text-xs text-muted">Les rendez-vous sans date restent visibles dans Agenda.</p>}
        </Card> : shownRows.length === 0 ? <Card className="p-10 text-center text-sm text-muted"><CalendarDays className="mx-auto mb-4"/>Aucun rendez-vous dans cette sélection.</Card> :
        <Card className="px-4 sm:px-6">
          {mode==='timeline'&&<h2 className="py-5 font-bold">Chronologie · {target?.title}</h2>}
          <div className="union-time-list">{shownRows.map(row=><TimeRow key={row.id}
           time={localTimeLabel(row.starts_at)} end={localTimeLabel(row.ends_at)} date={localDateLabel(row.starts_at)} endDate={localDateLabel(row.ends_at)}
           title={row.title} category={(owned.find(x=>x.id===row.workspace_id)?.title || (row.workspace_id == null ? 'Personnel' : 'Espace lié'))+' · '+(row.visibility==='private'?'Privé':row.visibility)+(row.source==='intake-manual'?' · '+(linkedRequest(row)?'Demande liée':'Demande supprimée ou indisponible'):'')}
           location={row.location}
           actions={mode==='agenda'&&editable(row)?<>{linkedRequest(row)&&<Link className="text-xs font-semibold underline" to={'/booking?space='+row.workspace_id+'#suivi'}>Voir la demande</Link>}<Button disabled={busy} size="sm" variant="outline" onClick={()=>{setIssue('');setDraft({id:row.id,title:row.title,workspace:row.workspace_id==null?'':String(row.workspace_id),start:local(row.starts_at),end:local(row.ends_at),location:row.location||''})}}>Modifier</Button><Button disabled={busy} size="sm" variant="outline" onClick={()=>remove(row)}>Supprimer</Button></>:undefined}/>)}</div>
        </Card>}
    </div>
  </Wrapper>;
}

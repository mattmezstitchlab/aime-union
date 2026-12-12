import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Plus } from 'lucide-react';
import { useSpaces, type PersonalAgendaEntry } from '../contexts/SpacesContext';
import { apiSend } from '../lib/api';
import { Button, Card, Field, Input, Select, Spinner, ErrorState, useToast } from '../components/ui';

const local = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,16);
};
const format = (iso: string | null) => iso && Number.isFinite(Date.parse(iso)) ? new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short'}).format(new Date(iso)) : 'Horaire non défini';
type Draft = { id: number | null; title: string; workspace: string; start: string; end: string; location: string };

export default function PersonalAgenda() {
  const { data, loading, error, activeSpace, refresh } = useSpaces();
  const { toast } = useToast();
  const [filter, setFilter] = useState('all');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [issue, setIssue] = useState('');
  const owned = data?.workspaces || [];
  const rows = (data?.agenda || []).filter(row => filter === 'all' || (filter === 'personal' ? row.workspace_id == null : String(row.workspace_id) === filter)).slice()
    .sort((a,b)=>(a.starts_at || '9999').localeCompare(b.starts_at || '9999'));
  const editable = (row: PersonalAgendaEntry) => row.source === 'manual' && row.visibility === 'private' && row.project_id == null && (row.workspace_id == null || owned.some(x => x.id === row.workspace_id));
  const openNew = () => {
    setIssue('');
    setDraft({id:null,title:'',workspace:filter === 'personal' ? '' : filter !== 'all' ? filter : owned.some(x => x.id === activeSpace?.id) ? String(activeSpace?.id) : '',start:'',end:'',location:''});
  };
  async function save() {
    if (!draft || busy) return;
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
  return <main className="mx-auto max-w-[1300px] px-5 py-10 sm:px-8">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
      <Link to="/espaces" className="text-sm font-semibold">UNION · Mes espaces</Link>
      <Link to="/plus" className="text-sm font-semibold">+ Studio ONE</Link>
    </div>
    <div className="my-8 flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs uppercase tracking-widest text-muted">Une identité · Plusieurs univers</p><h1 className="mt-2 text-4xl font-extrabold uppercase tracking-tight">Mon agenda</h1></div>
      <Button disabled={busy || loading || !!error || !!data?.agendaError} icon={<Plus size={15}/>} onClick={openNew}>Nouveau rendez-vous</Button>
    </div>
    <p className="mb-5 text-sm text-muted">Les rendez-vous privés de votre compte. Affichage dans le fuseau de votre navigateur : {Intl.DateTimeFormat().resolvedOptions().timeZone}. Les missions de mariage conservent leur agenda existant.</p>
    <Field label="Univers">
      <Select value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="all">Tous mes univers</option><option value="personal">Personnel, sans espace</option>
        {owned.map(space=><option key={space.id} value={String(space.id)}>{space.title}</option>)}
      </Select>
    </Field>
    {issue && <p className="my-4 border border-line p-3 text-sm" role="alert">{issue}</p>}
    {draft && <Card className="my-5 p-5">
      <h2 className="mb-4 font-bold">{draft.id ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous privé'}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Titre"><Input disabled={busy} maxLength={200} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></Field>
        <Field label="Espace"><Select disabled={busy} value={draft.workspace} onChange={e=>setDraft({...draft,workspace:e.target.value})}><option value="">Personnel</option>{owned.map(s=><option key={s.id} value={String(s.id)}>{s.title}</option>)}</Select></Field>
        <Field label="Début"><Input disabled={busy} type="datetime-local" value={draft.start} onChange={e=>setDraft({...draft,start:e.target.value})}/></Field>
        <Field label="Fin (facultative)"><Input disabled={busy} type="datetime-local" value={draft.end} onChange={e=>setDraft({...draft,end:e.target.value})}/></Field>
        <Field label="Lieu (facultatif)"><Input disabled={busy} maxLength={300} value={draft.location} onChange={e=>setDraft({...draft,location:e.target.value})}/></Field>
      </div>
      <div className="mt-4 flex gap-2"><Button loading={busy} onClick={save}>Enregistrer</Button><Button disabled={busy} variant="outline" onClick={()=>{setDraft(null);setIssue('')}}>Annuler</Button></div>
    </Card>}
    <div className="mt-6">
      {loading ? <Spinner /> : error || data?.agendaError ? <ErrorState message={error || data?.agendaError || 'Lecture impossible.'} onRetry={refresh}/> :
        rows.length === 0 ? <Card className="p-10 text-center text-sm text-muted"><CalendarDays className="mx-auto mb-4"/>Aucun rendez-vous dans cette sélection.</Card> :
        <Card>{rows.map(row=><div key={row.id} className="grid gap-3 border-b border-line p-4 last:border-b-0 md:grid-cols-[220px_1fr_auto]">
          <div><p className="text-sm font-semibold">{format(row.starts_at)}</p>{row.ends_at && <p className="text-xs text-muted">Fin : {format(row.ends_at)}</p>}</div>
          <div><p className="font-semibold">{row.title}</p><p className="text-xs text-muted">{owned.find(x=>x.id===row.workspace_id)?.title || (row.workspace_id == null ? 'Personnel' : 'Espace lié')} · {row.visibility === 'private' ? 'Privé' : row.visibility}{row.location ? ' · '+row.location : ''}</p></div>
          {editable(row) && <div className="flex flex-wrap gap-2"><Button disabled={busy} size="sm" variant="outline" onClick={()=>{setIssue('');setDraft({id:row.id,title:row.title,workspace:row.workspace_id == null?'':String(row.workspace_id),start:local(row.starts_at),end:local(row.ends_at),location:row.location || ''})}}>Modifier</Button><Button disabled={busy} size="sm" variant="outline" onClick={()=>remove(row)}>Supprimer</Button></div>}
        </div>)}</Card>}
    </div>
  </main>;
}

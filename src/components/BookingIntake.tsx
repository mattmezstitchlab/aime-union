import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,Inbox,Plus} from 'lucide-react';
import {useSpaces} from '../contexts/SpacesContext';
import {apiSend} from '../lib/api';
import {INTAKE_STATES,intakeRecords} from '../../api/_intake.js';
import {Button,Card,Field,Input,Select,Textarea} from './ui';
type Status=keyof typeof INTAKE_STATES;
type Draft={id:number|null;revision:number;title:string;need:string;status:Status;nextAction:string;due:string};
const empty=():Draft=>({id:null,revision:0,title:'',need:'',status:'new',nextAction:'',due:''});
export default function BookingIntake({workspace}:{workspace:number}){
 const {data,refresh}=useSpaces();
 const records=intakeRecords(data?.publications||[],(data?.workspaces||[]).map(s=>s.id)).filter(x=>x.workspace_id===workspace);
 const [draft,setDraft]=useState<Draft|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const patch=(p:Partial<Draft>)=>setDraft(d=>d?{...d,...p}:d);
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setError('');setNotice('');try{await fn();await refresh()}catch(e){setError(e instanceof Error?e.message:'Action impossible.')}finally{setBusy(false)}}
 function save(){if(!draft)return;void run(async()=>{await apiSend('/api/universe','POST',{action:'project-intake',operation:'save',workspace_id:workspace,id:draft.id,expected_revision:draft.revision,intake:{title:draft.title,need:draft.need,status:draft.status,nextAction:draft.nextAction,due:draft.due}});setDraft(null);setNotice('Demande enregistrée. Son échéance apparaît dans Mon agenda.')})}
 return <section id="suivi" className="mt-12 scroll-mt-24 border-t border-line pt-6">
 <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="index-tag">BOOKING · Suivi des demandes</p><h2 className="mt-2 text-3xl font-extrabold uppercase">Du contact à l’action.</h2></div><Button disabled={busy||!!draft} icon={<Plus size={15}/>} onClick={()=>setDraft(empty())}>Nouvelle demande</Button></div>
 <p className="mt-3 max-w-2xl text-sm text-muted">Saisissez une demande reçue par vos canaux habituels, qualifiez-la et planifiez la prochaine action. L’échéance est affichée dans votre agenda personnel, sans créer de rendez-vous ni bloquer de créneau. Aucun envoi au client.</p>
 {error&&<p role="alert" className="mt-4 border border-line p-3 text-sm">{error}</p>}{notice&&<p role="status" className="mt-4 text-sm">{notice}</p>}
 {draft&&<Card className="my-5 space-y-4 p-5"><Field label="Titre de la demande"><Input disabled={busy} maxLength={160} value={draft.title} onChange={e=>patch({title:e.target.value})}/></Field><Field label="Besoin exprimé (note privée)"><Textarea disabled={busy} maxLength={2000} rows={4} value={draft.need} onChange={e=>patch({need:e.target.value})}/></Field><Field label="État du suivi"><Select disabled={busy} value={draft.status} onChange={e=>{const status=e.target.value as Status;patch(status==='closed'?{status,nextAction:'',due:''}:{status})}}>{Object.entries(INTAKE_STATES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</Select></Field>{draft.status!=='closed'&&<div className="grid gap-3 sm:grid-cols-2"><Field label="Prochaine action"><Input disabled={busy} maxLength={200} value={draft.nextAction} onChange={e=>patch({nextAction:e.target.value})}/></Field><Field label="Échéance"><Input disabled={busy} type="date" value={draft.due} onChange={e=>patch({due:e.target.value})}/></Field></div>}<div className="flex gap-2"><Button loading={busy} onClick={save}>Enregistrer</Button><Button disabled={busy} variant="outline" onClick={()=>setDraft(null)}>Annuler</Button></div></Card>}
 <div className="mt-5 grid gap-3 sm:grid-cols-2">{records.map(x=><Card key={x.id} className="space-y-3 p-5"><p className="index-tag">{INTAKE_STATES[x.status as Status]} · Privé</p><h3 className="text-xl font-bold">{x.title}</h3>{x.need&&<p className="whitespace-pre-wrap break-words text-sm text-muted">{x.need}</p>}{x.due&&<div className="border-t border-line pt-3"><p className="text-xs font-semibold">{x.due.split('-').reverse().join('/')}</p><p className="text-sm">{x.nextAction}</p></div>}<div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={busy||!!draft} onClick={()=>setDraft({id:x.id,revision:x.revision,title:x.title,need:x.need,status:x.status as Status,nextAction:x.nextAction,due:x.due})}>Modifier</Button><Button size="sm" variant="outline" disabled={busy||!!draft} onClick={()=>{if(window.confirm('Supprimer cette demande et son échéance ?'))void run(async()=>{await apiSend('/api/universe','POST',{action:'project-intake',operation:'delete',workspace_id:workspace,id:x.id,expected_revision:x.revision,confirmed:true});setNotice('Demande supprimée.')})}}>Supprimer</Button></div></Card>)}</div>
 {!records.length&&<div className="mt-5 flex items-center gap-3 border border-line p-5 text-sm text-muted"><Inbox size={20}/>Aucune demande privée dans cet espace.</div>}
 <Link to={'/agenda-personnel?space='+workspace} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline">Voir les échéances dans Mon agenda <ArrowUpRight size={14}/></Link>
 </section>;
}

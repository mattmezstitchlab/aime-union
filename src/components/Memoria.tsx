import {useState} from 'react';
import MemoryViews from './MemoryViews';
import Heritage from './Heritage';
import {memoryNodes,type MemoryNode} from '../lib/memoryView';
import type {Space,SpacesPayload} from '../contexts/SpacesContext';
import {apiSend} from '../lib/api';
import {Button,Field,Input,Select,Textarea,Card} from './ui';
type Entry={title:string;category:string;text:string;date:string};
const empty=():Entry=>({title:'',category:'story',text:'',date:''});
const labels:Record<string,string>={story:'Récit de vie',skill:'Savoir-faire',recipe:'Recette',memory:'Souvenir'};
export default function Memoria({space,data,refresh}:{space:Space;data:SpacesPayload;refresh:()=>Promise<void>}){
 const [draft,setDraft]=useState<Entry>(empty),[id,setId]=useState<number|null>(null),[rev,setRev]=useState(0),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const rows=memoryNodes(data.publications,space.id);
 function load(n:MemoryNode){if(draft.text&&!window.confirm('Ouvrir ce souvenir et remplacer la saisie actuelle ?'))return;setDraft({title:n.title,text:n.text,date:n.date,category:n.category});setId(n.id);setRev(n.revision);setNotice('')}
 const patch=(p:Partial<Entry>)=>setDraft(d=>({...d,...p}));
 function clear(){setDraft(empty());setId(null);setRev(0)}
 async function save(){if(busy)return;setBusy(true);setNotice('');try{const r=await apiSend<{id:number;content:{revision:number}}>('/api/universe','POST',{action:'memoria-entry',operation:'save',workspace_id:space.id,id,expected_revision:rev,entry:draft});setId(r.id);setRev(r.content.revision);await refresh();setNotice('Souvenir privé enregistré.')}catch(e){setNotice(e instanceof Error?e.message:'Enregistrement impossible.')}finally{setBusy(false)}}
 async function remove(){if(!id||busy||!window.confirm('Supprimer ce souvenir ?'))return;setBusy(true);try{await apiSend('/api/universe','POST',{action:'memoria-entry',operation:'delete',workspace_id:space.id,id,expected_revision:rev,confirmed:true});clear();await refresh();setNotice('Souvenir supprimé.')}catch(e){setNotice(e instanceof Error?e.message:'Suppression impossible.')}finally{setBusy(false)}}
 return <div className="space-y-4 p-4"><h2 className="text-xl font-bold">Mon carnet de transmission</h2><p className="text-sm text-muted">Conservez vos histoires et savoir-faire. Rien n’est publié automatiquement. Évitez les informations personnelles de tiers sans leur accord.</p><div className="grid gap-3 lg:grid-cols-2"><Card className="space-y-3 p-4"><Button variant="outline" disabled={busy} onClick={()=>{if(!draft.text||window.confirm('Ouvrir un nouveau souvenir ?'))clear()}}>Nouveau souvenir</Button><Field label="Titre"><Input value={draft.title} maxLength={160} disabled={busy} onChange={e=>patch({title:e.target.value})}/></Field><Field label="Type de souvenir"><Select value={draft.category} disabled={busy} onChange={e=>patch({category:e.target.value})}>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</Select></Field><Field label="Date du souvenir (facultative)"><Input type="date" value={draft.date} disabled={busy} onChange={e=>patch({date:e.target.value})}/></Field><Field label="Mon récit"><Textarea rows={9} maxLength={12000} value={draft.text} disabled={busy} onChange={e=>patch({text:e.target.value})}/></Field><Button loading={busy} disabled={!draft.title.trim()||!draft.text.trim()} onClick={()=>void save()}>Enregistrer mon souvenir</Button>{id&&<Button variant="outline" disabled={busy} onClick={()=>void remove()}>Supprimer</Button>}{notice&&<p role="status" className="text-sm">{notice}</p>}</Card><MemoryViews nodes={rows} onSelect={load} disabled={busy}/></div><Heritage nodes={rows}/></div>
}

import {useState} from 'react';
import {useSpaces} from '../contexts/SpacesContext';
import {apiSend} from '../lib/api';
import {Button} from './ui';
export default function LiveHistory({id,disabled=false}:{id:number|null;disabled?:boolean}){
 const {data,refresh}=useSpaces();const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const p=data?.publications.find(v=>v.id===id&&v.visibility==='private'&&['live-team','live-music','live-room'].includes(v.kind)&&data.workspaces.some(w=>w.id===v.workspace_id));
 const history=Array.isArray(p?.content.previous)?p.content.previous as {revision:number;saved_at:string;entry:Record<string,unknown>}[]:[];
 if(!p||!history.length)return null;
 async function restore(revision:number){if(!p||busy||disabled||!window.confirm('Restaurer cette version ? La version actuelle sera conservée dans l’historique.'))return;setBusy(true);setError('');try{await apiSend('/api/universe','POST',{action:p.kind,operation:'restore',id:p.id,workspace_id:p.workspace_id,agenda_id:p.content.agenda_id,expected_revision:p.content.revision,restore_revision:revision,confirmed:true});await refresh()}catch(e){setError(e instanceof Error?e.message:'Restauration impossible.')}finally{setBusy(false)}}
 return <details className="mt-3"><summary className="cursor-pointer py-2 text-sm font-semibold">HISTORY · {history.length} version(s)</summary>{history.map(v=><div key={v.revision} className="flex flex-wrap items-center justify-between gap-2 py-2"><div><p className="text-sm">Version {v.revision} · {new Date(v.saved_at).toLocaleString('fr-FR')}</p><p className="text-xs text-muted">{String(v.entry?.title??v.entry?.role??v.entry?.name??'')}</p></div><Button size="sm" variant="outline" disabled={busy||disabled} onClick={()=>void restore(v.revision)}>Restaurer</Button></div>)}{error&&<p role="alert" className="text-sm">{error}</p>}</details>
}

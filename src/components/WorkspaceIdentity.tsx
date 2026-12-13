import {useEffect,useState} from 'react';
import type {SpacesPayload} from '../contexts/SpacesContext';
import {apiSend} from '../lib/api';
import {DATA_CHANGED} from '../lib/capsuleEvents';
import {Button,Field,Input,Textarea} from './ui';
export default function WorkspaceIdentity({identity,refresh}:{identity:SpacesPayload['identity'];refresh:()=>Promise<void>}){
 const [form,setForm]=useState({display_name:identity?.display_name||'',headline:identity?.headline||'',city:identity?.city||'',bio:identity?.bio||''});
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{setForm({display_name:identity?.display_name||'',headline:identity?.headline||'',city:identity?.city||'',bio:identity?.bio||''})},[identity?.id,identity?.display_name,identity?.headline,identity?.city,identity?.bio]);
 async function save(){if(!identity||busy)return;setBusy(true);setNotice('');try{await apiSend('/api/universe','POST',{action:'identity',patch:form});await refresh();window.dispatchEvent(new Event(DATA_CHANGED));setNotice('Identité enregistrée. Les champs LIVE liés sont actualisés.')}catch(err){setNotice(err instanceof Error?err.message:'Enregistrement impossible.')}finally{setBusy(false)}}
 return <div className="space-y-3"><p className="text-sm text-muted">Identité commune à tous vos espaces. Les références LIVE sont actualisées dans les aperçus privés ; aucune publication automatique.</p><div className="grid gap-3 sm:grid-cols-2"><Field label="Nom affiché"><Input maxLength={200} disabled={busy} value={form.display_name} onChange={e=>setForm({...form,display_name:e.target.value})}/></Field><Field label="Activité / rôle"><Input maxLength={200} disabled={busy} value={form.headline} onChange={e=>setForm({...form,headline:e.target.value})}/></Field><Field label="Ville"><Input maxLength={200} disabled={busy} value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></Field><Field label="Présentation"><Textarea rows={3} maxLength={4000} disabled={busy} value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})}/></Field></div><Button size="sm" loading={busy} disabled={!identity||!form.display_name.trim()} onClick={save}>Enregistrer mes informations</Button>{notice&&<p role="status" className="text-sm">{notice}</p>}</div>
}

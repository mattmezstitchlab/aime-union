import {useState} from 'react';
import type {Space} from '../contexts/SpacesContext';
import {useSpaces} from '../contexts/SpacesContext';
import {UNIVERSES} from '../lib/universes';
import {Button,Field,Input} from './ui';
import ProfessionDetails from './ProfessionDetails';
export default function WorkspaceInfoForm({space,requestedField}:{space:Space;requestedField?:string}){
 const {updateSpace,refresh}=useSpaces();
 const [title,setTitle]=useState(space.title),[accent,setAccent]=useState(typeof space.branding?.accent==='string'&&/^#[0-9a-f]{6}$/i.test(space.branding.accent)?space.branding.accent:'#0a0a0a'),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function save(){if(busy||!title.trim())return;setBusy(true);setNotice('');try{await updateSpace(space.id,{title:title.trim(),branding:{...space.branding,accent}});setNotice('Informations de cet espace enregistrées.')}catch(e){setNotice(e instanceof Error?e.message:'Enregistrement impossible.')}finally{setBusy(false)}}
 return <div className="space-y-3"><p className="text-xs text-muted">{UNIVERSES.find(u=>u.id===space.universe)?.label||space.universe}</p><Field label="Nom de l’espace"><Input value={title} maxLength={160} disabled={busy} onChange={e=>setTitle(e.target.value)}/></Field><Field label="Couleur d’accent"><input type="color" className="h-10 w-full border border-line bg-white" value={accent} disabled={busy} onChange={e=>setAccent(e.target.value)}/></Field><Button size="sm" loading={busy} disabled={!title.trim()} onClick={save}>Enregistrer cet espace</Button>{notice&&<p role="status" className="text-xs">{notice}</p>}<ProfessionDetails space={space} refresh={refresh} requestedField={requestedField} initiallyOpen/></div>
}

import {useState} from 'react';
import {usePro} from '../contexts/ProContext';
import {apiSend} from '../lib/api';
import {PROVIDER_CATEGORIES} from '../lib/pro';
import {Button,Card,Field,Input,Select} from './ui';
export default function CreatePrivateProfile(){
 const {refresh}=usePro();const [name,setName]=useState(''),[category,setCategory]=useState('autre'),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function create(){if(busy||!name.trim())return;setBusy(true);setError('');try{await apiSend('/api/provider','POST',{action:'create-profile',business_name:name,category});await refresh()}catch(e){setError(e instanceof Error?e.message:'Création impossible.')}finally{setBusy(false)}}
 return <Card className="p-6"><h2 className="text-xl font-extrabold">Créer mon profil professionnel</h2><p className="mt-2 text-sm text-muted">Renseignez votre véritable activité. Le profil reste privé et ne nécessite aucune invitation.</p><form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={e=>{e.preventDefault();void create()}}><Field label="Nom de l’activité"><Input required maxLength={160} value={name} onChange={e=>setName(e.target.value)}/></Field><Field label="Catégorie"><Select value={category} onChange={e=>setCategory(e.target.value)}>{PROVIDER_CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</Select></Field>{error&&<p role="alert" className="sm:col-span-2 text-sm">{error}</p>}<div><Button type="submit" disabled={!name.trim()} loading={busy}>Créer mon profil</Button></div></form></Card>
}

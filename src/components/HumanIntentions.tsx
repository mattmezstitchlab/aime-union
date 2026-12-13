import {useState} from 'react';
import {BookOpen,HandHeart,Handshake,CalendarHeart,Images,Users} from 'lucide-react';
import type {Space} from '../contexts/SpacesContext';
import {apiSend} from '../lib/api';
import {Button} from './ui';
const choices=[
 {id:'learn',label:'Apprendre',description:'Découvrir un savoir ou une pratique.',Icon:BookOpen},
 {id:'teach',label:'Transmettre',description:'Partager mon expérience.',Icon:HandHeart},
 {id:'support',label:'Accompagner',description:'Donner ou recevoir un coup de main.',Icon:Handshake},
 {id:'meet',label:'Se rencontrer',description:'Partager des moments.',Icon:CalendarHeart},
 {id:'remember',label:'Se souvenir',description:'Préserver des souvenirs.',Icon:Images},
 {id:'build',label:'Construire',description:'Créer quelque chose ensemble.',Icon:Users}
] as const;
export default function HumanIntentions({space,refresh}:{space:Space;refresh:()=>Promise<void>}){
 const stored=space.branding?.humanIntentions as {version?:number;items?:unknown[]}|undefined;
 const initial=choices.filter(c=>stored?.version===1&&Array.isArray(stored.items)&&stored.items.includes(c.id)).map(c=>c.id as string);
 const [selected,setSelected]=useState<string[]>(initial),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function save(){if(busy)return;setBusy(true);setNotice('');try{await apiSend('/api/universe','POST',{action:'human-intentions',workspace_id:space.id,intentions:selected});await refresh();setNotice('Intentions enregistrées. Aucune publication effectuée.')}catch(e){setNotice(e instanceof Error?e.message:'Enregistrement impossible.')}finally{setBusy(false)}}
 return <fieldset className="my-4 space-y-3 border-t border-line pt-3"><legend className="text-sm font-bold">Ce qui me tient à cœur</legend><p className="text-sm text-muted">Choisissez librement les intentions de cet espace. Aucun âge, handicap ou statut professionnel demandé. Ces choix ne sont pas publiés dans ATLAS.</p><div className="grid gap-2">{choices.map(({id,label,description,Icon})=><label key={id} className="flex min-h-12 items-center gap-3 border border-line p-3"><input type="checkbox" checked={selected.includes(id)} disabled={busy} onChange={e=>setSelected(v=>e.target.checked?[...v,id]:v.filter(x=>x!==id))}/><Icon size={20} aria-hidden="true"/><span><span className="block text-sm font-bold">{label}</span><span className="block text-xs text-muted">{description}</span></span></label>)}</div><Button loading={busy} onClick={()=>void save()}>Enregistrer mes intentions</Button>{notice&&<p role="status" className="text-sm">{notice}</p>}</fieldset>
}

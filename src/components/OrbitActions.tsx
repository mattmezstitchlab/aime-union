import {useState} from 'react';
import {CalendarDays,Briefcase,Package,Wallet,MessageCircle} from 'lucide-react';
import {useAccess} from './AccessPreferences';
import './orbit.css';
type Action='agenda'|'offer'|'resource'|'budget'|'messages';
const entries=[{id:'agenda',label:'Rendez-vous',Icon:CalendarDays},{id:'offer',label:'Prestation',Icon:Briefcase},{id:'resource',label:'Ressource',Icon:Package},{id:'budget',label:'Budget',Icon:Wallet},{id:'messages',label:'Messages',Icon:MessageCircle}] as const;
export default function OrbitActions({onAction,disabled}:{onAction:(a:Action)=>void;disabled:(a:Action)=>boolean}){
 const {prefs}=useAccess();const [list,setList]=useState(false);
 return <section aria-label="Actions ORBIT" className="mt-3"><div className="flex items-center justify-between"><p className="text-xs font-bold tracking-widest">ORBIT</p><button type="button" className="min-h-11 text-xs underline" aria-pressed={list||prefs.text} onClick={()=>setList(v=>!v)} disabled={prefs.text}>{list||prefs.text?'Vue liste':'Afficher en liste'}</button></div><div className={list||prefs.text?'aime-orbit-list':'aime-orbit'}>{entries.map(({id,label,Icon},i)=><button type="button" key={id} disabled={disabled(id)} onClick={()=>onAction(id)} className={'aime-orbit-action orbit-'+i}><span className="aime-orbit-icon"><Icon size={20} aria-hidden="true"/></span><span>{label}</span></button>)}</div></section>
}

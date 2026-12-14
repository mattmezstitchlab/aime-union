import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {CalendarDays,Music2,MessageCircle,Wallet,ChevronLeft,ChevronRight,X,RefreshCw,LayoutGrid,Plus,UserRound} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {useSpaces} from '../contexts/SpacesContext';
import {dayPulse,pulseDraftStart} from '../lib/pulseTime';
import {isAccountPath} from '../lib/navigation';
import PulseAudio,{type AudioSource} from './PulseAudio';
import {PulseWave} from './PulseScale';
import WorkspacePanel from './WorkspacePanel';
import WorkspaceToolLibrary from './WorkspaceToolLibrary';
import MeSections from './MeSections';
import WorkspaceIdentity from './WorkspaceIdentity';
import AccessPreferences from './AccessPreferences';
import PulseBudget from './PulseBudget';
import PulseMessages from './PulseMessages';
import {useAccess} from './AccessPreferences';
import {NORTH_OPEN,SOUTH_OPEN,STACK_OPEN,PULSE_OPEN,WORKSPACE_COMMAND,WORKSPACE_PANEL_STATE} from '../lib/capsuleEvents';
import './access-pulse.css';
const modes=[{id:'time',label:'Temps',description:'Votre journée et vos rendez-vous.',Icon:CalendarDays},{id:'music',label:'Musique',description:'Écoutez un fichier audio de votre appareil.',Icon:Music2},{id:'messages',label:'Messages',description:'Les échanges de vos équipes mariage.',Icon:MessageCircle},{id:'budget',label:'Budget',description:'Les montants réellement renseignés.',Icon:Wallet}] as const;
type Mode=typeof modes[number]['id'];
const dateKey=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const clock=(iso:string|null)=>iso?new Date(iso).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'Fin non renseignée';
export default function PulseDock(){
 const {user}=useAuth();const location=useLocation(),navigate=useNavigate();const {prefs}=useAccess();const {data,loading,error,refresh,activeSpace}=useSpaces();
 const [open,setOpen]=useState(false),[mode,setMode]=useState<Mode>('time'),[date,setDate]=useState(()=>dateKey(new Date())),[selected,setSelected]=useState<number|null>(null),[minute,setMinute]=useState(540),[audio,setAudio]=useState<AudioSource|null>(null),[now,setNow]=useState(()=>new Date());
 const [localPanel,setLocalPanel]=useState<'ai'|'me'|null>(null);
 const [workspacePanel,setWorkspacePanel]=useState<string|null>(null);
 useEffect(()=>{const sync=(e:Event)=>{const value=(e as CustomEvent<string|null>).detail;setWorkspacePanel(value);if(value)setOpen(false)};window.addEventListener(WORKSPACE_PANEL_STATE,sync);return()=>window.removeEventListener(WORKSPACE_PANEL_STATE,sync)},[]);
 function showPulse(next?:Mode){setLocalPanel(null);window.dispatchEvent(new Event(SOUTH_OPEN));window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:'close'}));if(next)setMode(next);setOpen(true)}
 function workspaceCommand(cmd:'ai'|'create'|'me'){setOpen(false);window.dispatchEvent(new Event(SOUTH_OPEN));if(!activeSpace&&!loading&&!error&&cmd!=='create'){setLocalPanel(localPanel===cmd?null:cmd);return}setLocalPanel(null);if(location.pathname==='/espaces'&&activeSpace&&!loading&&!error){window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:cmd}));return}navigate(activeSpace?'/espaces?space='+activeSpace.id+'&panel='+cmd:'/espaces?creer=1')}
 const audioRef=useRef<HTMLAudioElement>(null),trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const timer=window.setInterval(()=>setNow(new Date()),30000);return()=>window.clearInterval(timer)},[]);
 useEffect(()=>{const close=()=>{setOpen(false);setLocalPanel(null)};for(const e of [NORTH_OPEN,SOUTH_OPEN,STACK_OPEN])window.addEventListener(e,close);return()=>{for(const e of [NORTH_OPEN,SOUTH_OPEN,STACK_OPEN])window.removeEventListener(e,close)}},[]);
 useEffect(()=>{const launch=(e:Event)=>{const m=(e as CustomEvent).detail;if(m==='budget'||m==='messages'||m==='time'||m==='music'){showPulse(m)}};window.addEventListener(PULSE_OPEN,launch);return()=>window.removeEventListener(PULSE_OPEN,launch)},[]);
 useEffect(()=>{setOpen(false);setLocalPanel(null);if(!isAccountPath(location.pathname))audioRef.current?.pause()},[location.pathname,location.search]);
 useEffect(()=>{if(!open)return;const esc=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}};document.addEventListener('keydown',esc);return()=>document.removeEventListener('keydown',esc)},[open]);
 useEffect(()=>()=>{if(audio)URL.revokeObjectURL(audio.url)},[audio]);
 const start=new Date(date+'T00:00:00'),end=new Date(start);end.setDate(end.getDate()+1);const span=+end-+start;
 const available=!!data&&!loading&&!error&&!data.agendaError&&Array.isArray(data.agenda);
 const rows=available?data!.agenda!.filter(a=>{const s=Date.parse(a.starts_at||''),e=Date.parse(a.ends_at||'');return Number.isFinite(s)&&s<+end&&(Number.isFinite(e)&&e>s?e>+start:s>=+start)}).sort((a,b)=>Date.parse(a.starts_at!)-Date.parse(b.starts_at!)):[];
 const pulse=dayPulse(date,rows);
 const bars=pulse.bars.map(b=>({h:b.count?Math.min(48,12+b.count*12):b.unknown?12:2,color:b.unknown?'#a56b20':b.count?'#8056d6':'#b7b7c1'}));
 const draftStart=pulseDraftStart(date,minute);const picked=draftStart?Date.parse(draftStart):NaN;const selectedBar=pulse.bars.find(b=>picked>=b.start&&picked<b.end);
 
 const detail=rows.find(r=>r.id===selected),current=modes.find(m=>m.id===mode)!;
 const today=date===dateKey(now),position=today?Math.max(0,Math.min(100,(+now-+start)/span*100)):null;
 function changeDate(value:string){if(value){try{dayPulse(value,[]);setDate(value);setSelected(null)}catch{}}}
 function step(day:number){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+day);changeDate(dateKey(d))}
 function select(id:number){setSelected(id);if(prefs.haptic&&typeof navigator.vibrate==='function')navigator.vibrate(35)}
 function close(){setOpen(false);trigger.current?.focus()}
 if(!user||!isAccountPath(location.pathname)||window.self!==window.top)return null;
 return <>
 {localPanel==='ai'&&<WorkspacePanel title="Mes outils" subtitle="Mon compte" onClose={()=>setLocalPanel(null)}><WorkspaceToolLibrary onOpen={()=>setLocalPanel(null)}/></WorkspacePanel>}
 {localPanel==='me'&&<WorkspacePanel title="Moi et mon espace" subtitle="Mon compte" onClose={()=>setLocalPanel(null)}><MeSections sections={{identity:data?<WorkspaceIdentity identity={data.identity} refresh={refresh}/>:undefined,access:<AccessPreferences/>}}/></WorkspacePanel>}
 <div data-union-chrome data-aime-pulse className={'aime-pulse-dock '+(open?'expanded':'')}>
 <section id="aime-pulse-panel" aria-label="PULSE" hidden={!open} className="aime-pulse-body">
 <header className="aime-pulse-header"><div><p className="aime-pulse-kicker">PULSE · {today&&mode==='time'?'Aujourd’hui':'Mon activité'}</p><h2><current.Icon size={24} aria-hidden="true"/>{current.label}</h2><p>{current.description}</p></div><button type="button" className="aime-pulse-icon" onClick={close} aria-label="Fermer PULSE"><X size={21}/></button></header>
 <button type="button" className="aime-pulse-link mb-3" onClick={()=>workspaceCommand('ai')}>← Tous les outils AI</button><div role="group" aria-label="Modes PULSE" className="aime-pulse-tabs">{modes.map(({id,label,Icon})=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>setMode(id)}><Icon size={18}/><span>{label}</span></button>)}</div>
 {mode==='time'&&<div className="space-y-4">
 <div className="aime-pulse-date"><button type="button" className="aime-pulse-icon" aria-label="Jour précédent" onClick={()=>step(-1)}><ChevronLeft size={20}/></button><input aria-label="Date de la journée" type="date" value={date} onChange={e=>changeDate(e.target.value)}/><button type="button" className="aime-pulse-icon" aria-label="Jour suivant" onClick={()=>step(1)}><ChevronRight size={20}/></button></div>
 <div className="flex items-center justify-between gap-2"><button type="button" className="aime-pulse-link" onClick={()=>changeDate(dateKey(new Date()))}>Aujourd’hui</button><button type="button" className="aime-pulse-link" onClick={()=>void refresh()}><RefreshCw size={15}/>Actualiser</button></div>
 {!available?<p role="status" className="aime-pulse-empty">{loading?'Chargement de l’agenda…':'Agenda indisponible. Actualisez pour réessayer.'}</p>:<>
 {!prefs.text&&<div className="aime-pulse-chart"><div className="relative pt-6"><PulseWave bars={bars} className="h-20 w-full"/>{position!==null&&<div aria-hidden="true" className="aime-pulse-now" style={{left:position+'%'}}><span>{now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</span></div>}</div><div aria-hidden="true" className="flex justify-between text-xs tabular-nums text-muted"><span>00h</span><span>06h</span><span>12h</span><span>18h</span><span>24h</span></div><p className="mt-2 text-sm text-muted">Chaque barre représente 15 minutes. Violet : rendez-vous avec durée. Ocre : rendez-vous sans durée connue.</p></div>}
 <div className="aime-pulse-chart"><p className="text-sm font-bold">Occupation enregistrée</p><p className="text-2xl font-bold tabular-nums">{Math.floor(pulse.occupiedMinutes/60)} h {String(pulse.occupiedMinutes%60).padStart(2,'0')}</p><p className="text-sm text-muted">Durées cumulées sans compter deux fois les chevauchements. {pulse.unknownCount>0?pulse.unknownCount+' rendez-vous sans durée connue.':'Les autres périodes ne constituent pas une disponibilité garantie.'}</p></div><div className="space-y-2"><label className="block text-sm font-bold" htmlFor="pulse-time-select">Préparer un rendez-vous à {String(Math.floor(minute/60)).padStart(2,'0')}h{String(minute%60).padStart(2,'0')}</label><input id="pulse-time-select" type="range" min={0} max={1425} step={15} value={minute} onChange={e=>setMinute(Number(e.target.value))} className="w-full accent-[#8056d6]" aria-valuetext={String(Math.floor(minute/60)).padStart(2,'0')+'h'+String(minute%60).padStart(2,'0')}/><p className="text-sm text-muted">{!draftStart?'Horaire inexistant dans ce fuseau.':selectedBar?.count?'Rendez-vous déjà enregistré sur cet intervalle.':pulse.unknownCount?'Durées inconnues : vérifiez votre disponibilité.':'Aucune occupation enregistrée sur cet intervalle.'}</p>{draftStart&&<Link className="aime-pulse-primary" to={'/agenda-personnel?new=1&start='+encodeURIComponent(draftStart)} onClick={()=>setOpen(false)}>Préparer le rendez-vous <ChevronRight size={18}/></Link>}</div><div className="flex items-center justify-between gap-2"><h3 className="text-base font-bold">Agenda du jour</h3><span className="text-sm text-muted">{rows.length} rendez-vous</span></div>
 <ul className="space-y-2">{rows.map(r=><li key={r.id}><button type="button" aria-pressed={selected===r.id} onClick={()=>select(r.id)} className="aime-pulse-event"><span className="font-semibold tabular-nums">{clock(r.starts_at)} — {clock(r.ends_at)}</span><strong>{r.title}</strong>{r.location&&<span className="text-sm text-muted">{r.location}</span>}</button></li>)}</ul>
 {!rows.length&&<p className="aime-pulse-empty">Aucun rendez-vous enregistré ce jour.</p>}
 {detail&&<div className="aime-pulse-chart"><strong>{detail.title}</strong><p className="text-sm">{detail.starts_at&&new Date(detail.starts_at).toLocaleString('fr-FR')} — {detail.ends_at?new Date(detail.ends_at).toLocaleString('fr-FR'):'Fin non renseignée'}</p>{prefs.voice&&'speechSynthesis' in window&&<button className="aime-pulse-link" onClick={()=>{const u=new SpeechSynthesisUtterance(detail.title+' '+clock(detail.starts_at));u.lang='fr-FR';window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}}>Lire ce moment</button>}</div>}
 </>}<Link className="aime-pulse-primary" to={'/agenda-personnel?day='+encodeURIComponent(date)} onClick={()=>setOpen(false)}>Ouvrir mon agenda <ChevronRight size={18}/></Link>
 </div>}
 {open&&mode==='messages'&&<PulseMessages pauseMusic={()=>audioRef.current?.pause()}/>}
 {open&&mode==='budget'&&<PulseBudget wedding={location.pathname==='/studio'||location.pathname.startsWith('/studio/')}/>}
 <PulseAudio source={audio} player={audioRef} visible={open&&mode==='music'} onChoose={file=>{audioRef.current?.pause();setAudio({url:URL.createObjectURL(file),name:file.name,file})}} onClear={()=>{audioRef.current?.pause();setAudio(null)}} onWave={()=>{}}/>
 </section>
 <div className="aime-pulse-controls union-minimal-controls"><div className="aime-union-commands" role="group" aria-label="Commandes de mon espace">{([{id:'ai',label:'AI',aria:'Bibliothèque des outils',Icon:LayoutGrid},{id:'create',label:'+',aria:'Créer ou modifier',Icon:Plus},{id:'me',label:'ME',aria:'Mes informations',Icon:UserRound}] as const).map(({id,label,aria,Icon})=><button key={id} type="button" aria-label={aria} ref={id==='ai'?trigger:undefined} aria-expanded={workspacePanel===id||localPanel===id||(id==='ai'&&open)} aria-controls={id==='ai'&&open?'aime-pulse-panel':workspacePanel===id||localPanel===id?'union-workspace-panel':undefined} onClick={()=>workspaceCommand(id)}>{id!=='create'&&<Icon size={18} aria-hidden="true"/>}<span>{label}</span></button>)}</div></div>
 </div></>
}

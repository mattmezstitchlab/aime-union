import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpFromLine, CalendarDays, Check, ChevronDown, Globe, Heart, LayoutGrid, ListChecks, LockKeyhole, Menu, Palette, PencilLine, Plus, Share2, Store, UsersRound, Wallet, X } from 'lucide-react';
import { siteFor } from '../shared/site.js';
import { activateWedding, couple, dateLabel, errorText, organizerKey, otherWeddings, request } from './lib/common';
import type { Controls, Details, Format, Page, SaveFields, Wedding } from './lib/types';
import { Brand, Confirmation, CopyLink, Loading, Modal, Notice, PrivateNote } from './components/UI';
import { useOutside } from './lib/useOutside';
import { Invitation } from './components/Site';
import { DevicePair, GuestChoice, LivePreview } from './components/Previews';
import { DetailsDialog, SiteEditor } from './components/Editor';
import { GuestDialog, Guests, ShareDialog } from './components/Guests';
import { Dashboard, Day, Records } from './components/Planner';
import { Atelier } from './components/Atelier';

function Header({ctrl,page,create,select}:{ctrl:Controls;page:Page;create:()=>void;select:(id:string)=>void}) {
  const {w}=ctrl;
  const others=otherWeddings();
  const [menu,setMenu]=useState(false);const [nav,setNav]=useState(false);const [device,setDevice]=useState(false);
  const profile=useRef<HTMLDivElement>(null);const links=useRef<HTMLDivElement>(null);
  useOutside(profile,()=>setMenu(false),menu);useOutside(links,()=>setNav(false),nav);
  function go(v:Page){setMenu(false);setNav(false);ctrl.go(v);}
  const navBtn=(tab:Page,label:string,icon:ReactNode)=><button className="nav-link" aria-current={page===tab?'page':undefined} onClick={()=>go(tab)}>{icon}{label}</button>;
  return <header className="topbar"><div className="topbar-inner">
    <button className="brand-trigger" onClick={()=>go('home')} aria-label="Cadence, vue d’ensemble"><Brand/></button>
    <div className="nav-container" ref={links}>
      <button className="icon-btn nav-hamburger" onClick={()=>setNav(!nav)} aria-label="Menu de navigation" aria-expanded={nav}>{nav?<X/>:<Menu/>}</button>
      <nav aria-label="Planification" className={'main-nav '+(nav?'open':'')}>
        {navBtn('home','Vue d’ensemble',<LayoutGrid/>)}{navBtn('guests','Invités',<UsersRound/>)}{navBtn('vendors','Prestataires',<Store/>)}{navBtn('budget','Budget',<Wallet/>)}{navBtn('tasks','Tâches',<ListChecks/>)}{navBtn('day','Jour J',<CalendarDays/>)}
      </nav>
    </div>
    <div className="header-actions">
      <button className="mini-link" aria-haspopup={page==='mini'?'dialog':undefined} title={page==='mini'?'Afficher le mini-site en plein écran':'Ouvrir le mini-site'} onClick={()=>go('mini')}>
        <Globe/>{page==='mini'?'Voir le mini-site':'Mini-site'}
      </button>
      <span className="vert"/>
      <div className="profile" ref={profile}>
        <button className="profile-trigger" aria-label="Menu des mariés" aria-expanded={menu} onClick={()=>setMenu(!menu)}>
          {w.details.cover?<img src={w.details.cover==='/images/couverture.webp'?'/images/couple.webp':w.details.cover} alt=""/>:<span><Heart/></span>}<ChevronDown/>
        </button>
        {menu && <div className="popup profile-menu">
          <div className="profile-info"><strong>{couple(w.details)||'Notre mariage'}</strong><small>{dateLabel(w.details.date)}</small></div><hr/>
          <button onClick={()=>{setMenu(false);ctrl.openDetails();}}><Heart/>Informations du mariage</button>
          <button onClick={()=>{setMenu(false);setDevice(true);}}><LockKeyhole/>Accès des mariés</button>
          <button disabled={ctrl.busy} onClick={()=>{setMenu(false);create();}}><Plus/>Créer mon mariage</button>
          {others.length>0 && <><hr/><p className="menu-overline">Autres mariages</p>{others.map(([id,label])=><button key={id} disabled={ctrl.busy} onClick={()=>select(id)}><CalendarDays/>{label}</button>)}</>}
        </div>}
      </div>
    </div>
    {device && <Modal title="Accès des mariés" close={()=>setDevice(false)} icon={<LockKeyhole/>}><div className="step-stack"><p className="dialog-text">Votre espace est associé à ce navigateur. Conservez ce lien privé pour retrouver le même mariage sur un autre appareil ou le gérer à deux.</p><PrivateNote>Ce lien donne accès à toutes les données et à la publication du site. Ne le transmettez jamais à un invité.</PrivateNote><CopyLink url={window.location.origin+'/#espace='+organizerKey()}/></div></Modal>}
  </div></header>;
}
function MiniSite({ctrl,expanded,setExpanded,create}:{ctrl:Controls;expanded?:Format;setExpanded:(format?:Format)=>void;create:()=>void}) {
  const {w}=ctrl;const {publication:pub}=w;
  const [studio,setStudio]=useState(false);
  const [id,setId]=useState('');const [edit,setEdit]=useState(false);const [confirm,setConfirm]=useState(false);
  const guest=w.guests.find(g=>g.id===id);
  const site=siteFor(w,guest?.access);
  async function publish(){if(await ctrl.publish(true)){setConfirm(false);ctrl.share(guest?.id||'');}}
  return <main className="content mini-page">
    <div className="mini-top">
      <div className="mini-title"><h1>Notre mini-site</h1>
        {w.example ? <button className="status example-start" onClick={create} title="Créer mon mariage sans les données d’exemple"><span><i/>Exemple</span>Créer le mien<Plus/></button>
          : <span className={'status '+(pub.at && !pub.dirty?'published':'')}><i/>{!pub.at?'Brouillon':pub.dirty?'Modifications non publiées':'En ligne'}</span>}
      </div>
      <div className="mini-actions">
        <GuestChoice guests={w.guests} id={id} onChange={setId} expand={()=>setExpanded(window.innerWidth<700?'mobile':'desktop')}/>
        <span className="vert"/>
        <button className="btn secondary quick-edit" aria-label="Modifier" title="Modification rapide" onClick={()=>setEdit(true)}><PencilLine/><span>Modifier</span></button>
        <button className="btn secondary open-studio" title="Ouvrir l’éditeur visuel" onClick={()=>setStudio(true)}><Palette/><span>Éditeur<span className="studio-detail"> visuel</span></span></button>
        {pub.at && <button className={'btn '+(pub.dirty?'secondary icon-share':'primary')} title="Partager" onClick={()=>ctrl.share(pub.ids.includes(id)?id:'')}><Share2/><span>Partager</span></button>}
        {(!pub.at || pub.dirty) && <button className="btn primary publish-btn" onClick={()=>setConfirm(true)}><ArrowUpFromLine/><span>Publier<span className="publish-detail">{pub.at?' les modifications':' le site'}</span></span></button>}
      </div>
    </div>
    <DevicePair site={site} guest={guest} expand={setExpanded}/>
    {expanded && <LivePreview initial={expanded} id={id} setId={setId} draft={w} guests={w.guests} close={()=>setExpanded(undefined)}/>}
    {edit && <SiteEditor ctrl={ctrl} close={()=>setEdit(false)} guestId={id}/>}
    {studio && <Atelier ctrl={ctrl} initialGuest={id} close={()=>setStudio(false)} publish={selected=>{setId(selected);setStudio(false);setConfirm(true);}}/>}
    {confirm && !w.guests.length && <GuestDialog ctrl={ctrl} first close={()=>setConfirm(false)}/>}
    {confirm && w.guests.length>0 && <Confirmation title={pub.at?'Publier les modifications ?':'Publier le mini-site ?'} action={pub.at?'Publier les modifications':'Publier le site'} confirm={publish} close={()=>setConfirm(false)} busy={ctrl.busy} icon={<Globe/>} text={<div className="step-stack">
      <p>{pub.at?'Cette version remplacera celle en ligne. Les liens existants resteront valides.':'Votre site deviendra accessible uniquement avec un lien personnel. Vous pourrez le dépublier à tout moment.'}</p>
      <div className="publish-points"><p><Check/>Un lien individuel par invité ({w.guests.length})</p><p><Check/>{site.visual?.hidden.includes('rsvp')?'Confirmations de présence désactivées':'Réponses regroupées dans Invités'}</p>{w.settings.protected && <p><LockKeyhole/>Accès protégé par mot de passe</p>}<p><Check/>Aucun envoi automatique</p></div>
      <PrivateNote>Votre budget, vos tâches, vos coordonnées privées et les consignes des prestataires restent confidentiels.</PrivateNote>
    </div>}/>}
  </main>;
}
function Workspace({onSwitch}:{onSwitch:()=>void}){
  const [w,setWedding]=useState<Wedding>();const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  const [start,setStart]=useState(()=>otherWeddings().length===0);
  const [entry,setEntry]=useState<{details:Details;time:string}>();
  const [page,setPage]=useState<Page>('mini');const [details,setDetails]=useState<'edit'|'create'>();const [shared,setShared]=useState<string>();
  const [expanded,setExpanded]=useState<Format>();
  const [toast,setToast]=useState<{message:string;fail:boolean}>();const timer=useRef<number>(0);const loadIndex=useRef(0);
  const flash=useCallback((message:string,fail=false)=>{clearTimeout(timer.current);setToast({message,fail});timer.current=window.setTimeout(()=>setToast(undefined),fail?5800:2900);},[]);
  const load=useCallback(async()=>{
    const ticket=++loadIndex.current;
    const data=await request<Wedding>('/api/wedding');
    if(loadIndex.current===ticket){setWedding(data);setError('');}
  },[]);
  const boot=useCallback(()=>{void load().catch(e=>setError(errorText(e)));},[load]);
  useEffect(()=>{boot();return()=>clearTimeout(timer.current);},[boot]);
  useEffect(()=>{
    if(page!=='guests' || busy)return;
    const refresh=()=>{if(document.visibilityState==='visible')void load().catch(e=>flash(errorText(e),true));};
    const interval=window.setInterval(refresh,15000);window.addEventListener('focus',refresh);
    return()=>{clearInterval(interval);window.removeEventListener('focus',refresh);};
  },[page,busy,load,flash]);
  if(!w)return <Loading error={error} retry={()=>{setError('');boot();}}/>;
  const selectWedding=(id:string)=>{
    activateWedding(id,w.details);
    window.scrollTo(0,0);
    onSwitch();
  };
  async function createWedding(info:Details,time:string){
    if(busy)return;
    setBusy(true);
    try {
      const id=crypto.randomUUID();
      await request('/api/wedding','POST',{action:'create',details:info,time},id);
      selectWedding(id);
    }catch(err){setBusy(false);flash(errorText(err),true);}
  }
  async function mutate(fn:()=>Promise<unknown>,message:string){
    if(busy)return false;
    setBusy(true);
    try{await fn();await load();flash(message);return true;}catch(err){flash(errorText(err),true);return false;}finally{setBusy(false);}
  }
  const save=(change:SaveFields,message='Modifications enregistrées')=>mutate(async()=>{
    let patch=change;
    if(change.details?.cover.startsWith('data:image/')){
      const photo=await request<{url:string}>('/api/photo','POST',{fileBase64:change.details.cover.split(',')[1]});
      patch={...change,details:{...change.details,cover:photo.url}};
    }
    return request('/api/wedding','PUT',{...patch,revision:w.revision});
  },message);
  const ctrl:Controls={w,busy,save,flash,
    openDetails:()=>setDetails('edit'),share:(id='')=>setShared(id),
    go:dest=>{
      if(dest==='mini' && page==='mini'){
        setExpanded(window.innerWidth<700?'mobile':'desktop');
        return;
      }
      setToast(undefined);setPage(dest);window.scrollTo(0,0);
      if(!busy)void load().catch(e=>flash(errorText(e),true));
    },
    changeGuest:(method,g)=>mutate(()=>request('/api/guests',method,g),method==='DELETE'?'Invité supprimé':method==='POST'?'Invité ajouté':'Invité mis à jour'),
    publish:enabled=>mutate(()=>request('/api/wedding',enabled?'POST':'DELETE',{action:enabled?'publish':'unpublish',revision:w.revision}),enabled?'Mini-site publié':'Mini-site dépublié')
  };
  const creating=page==='mini' && w.example && start;
  const create=()=>{
    if(creating)document.querySelector<HTMLInputElement>('.creation-form input')?.focus();
    else if(page==='mini' && w.example)setStart(true);
    else setDetails('create');
  };
  return <><Header ctrl={ctrl} page={page} create={create} select={selectWedding}/>
    {creating?<DetailsDialog ctrl={ctrl} create={createWedding} close={()=>{setStart(false);window.scrollTo(0,0);}} preview={{expanded,collapse:()=>setExpanded(undefined),entry,setEntry}}/>
      :page==='mini'?<MiniSite ctrl={ctrl} expanded={expanded} setExpanded={setExpanded} create={create}/>:page==='home'?<Dashboard ctrl={ctrl}/>:page==='guests'?<Guests ctrl={ctrl}/>:page==='day'?<Day ctrl={ctrl}/>:<Records key={page} ctrl={ctrl} kind={page}/>}
    {details && <DetailsDialog ctrl={ctrl} create={details==='create'?createWedding:undefined} close={()=>setDetails(undefined)}/>}
    {shared!==undefined && <ShareDialog ctrl={ctrl} initial={shared} close={()=>setShared(undefined)}/>}
    {toast && <Notice {...toast}/>}
  </>;
}
export default function App(){
  const code=new URLSearchParams(window.location.search).get('invitation');
  const [space,setSpace]=useState(0);
  return code!==null?<Invitation code={code}/>:<Workspace key={space} onSwitch={()=>setSpace(n=>n+1)}/>;
}

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUpRight, Heart, LockKeyhole, Menu, X } from 'lucide-react';
import type { Answer, Format, SiteData } from '../lib/types';
import { couple, dateLabel, errorText, hour, request } from '../lib/common';
import { useOutside } from '../lib/useOutside';
import { Field, Loading, Modal, Spinner, TimelineMoment } from './UI';
import { AtelierSite } from './AtelierSite';
import '../styles/site.css';

type Reply = (body:object)=>Promise<void>;
interface SiteProps { site:SiteData; format?:Format; guest?:Answer; reply?:Reply; showProgram?:boolean }

function AnswerForm({guest,close,reply}:{guest?:Answer;close:()=>void;reply?:Reply}){
  const [status,setStatus]=useState(guest?.status||'pending');
  const [diet,setDiet]=useState(guest?.diet||'');
  const [sent,setSent]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  async function respond(e:FormEvent){
    e.preventDefault();if(status==='pending') return setError('Indiquez si vous serez présent.');
    setBusy(true);setError('');
    try { if(reply)await reply({mode:'answer',status,diet}); setSent(true); } catch(e){setError(errorText(e));} finally{setBusy(false);}
  }
  return <Modal title={sent?'Merci pour votre réponse !':'Confirmer ma présence'} close={close} icon={<Heart className="rsvp-icon"/>}>
    {sent?<div className="step-stack"><p>{reply?'Votre réponse a été transmise aux mariés. Vous pouvez la modifier à tout moment avec votre lien personnel.':'Fin de la simulation. Aucune réponse n’a été enregistrée.'}</p><button className="btn primary" onClick={close}>Retour au site</button></div>:
    <form onSubmit={respond} className="step-stack">
      {!reply && <div className="preview-only">Mode aperçu · Cette réponse ne sera pas envoyée.</div>}
      <p className="dialog-text">{guest?.name?<><strong>{guest.name}, </strong>pourrons-nous</>:'Pourrons-nous'} compter sur votre présence ?</p>
      <div className="answer-choices">
        <label><input type="radio" name="response" checked={status==='yes'} onChange={()=>{setStatus('yes');setError('');}}/> Oui, avec plaisir !</label>
        <label><input type="radio" name="response" checked={status==='no'} onChange={()=>{setStatus('no');setError('');}}/> Non, je ne pourrai pas venir</label>
      </div>
      {status==='yes' && <Field label="Besoins alimentaires (facultatif)" rows={3} max={500} value={diet} onChange={setDiet} placeholder="Allergies, régime végétarien, intolérances…"/>}
      {error && <p role="alert" className="form-error">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy && <Spinner/>}{reply?'Envoyer ma réponse':'Simuler ma réponse'}</button>
    </form>}
  </Modal>;
}
function Music({reply,song}:{reply?:Reply;song?:string}){
  const [title,setTitle]=useState(song||''); const [sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  async function submit(e:FormEvent){
    e.preventDefault();if(!title.trim())return;setBusy(true);setError('');
    try{ if(reply)await reply({mode:'song',song:title});setSent(true); }catch(err){setError(errorText(err));}finally{setBusy(false);}
  }
  return <section className="guest-music site-section chapter" data-anchor="Musique"><div><p className="site-label">Musique</p><h2>Sur la piste de danse</h2></div><div><p>Quelle chanson vous fera danser&nbsp;?</p>
    <form onSubmit={submit}><input value={title} onChange={e=>{setSent(false);setTitle(e.target.value);}} placeholder="Titre et artiste" aria-label="Titre et artiste" required maxLength={200}/><button disabled={busy || !title.trim()}>{busy?<Spinner/>:song?'Modifier':'Proposer'}</button></form>
    {sent && <p>{reply?'Merci pour votre suggestion !':'Aperçu uniquement · suggestion non envoyée.'}</p>}{error && <p role="alert">{error}</p>}</div>
  </section>;
}
function Fact({value,caption}:{value:string;caption?:string}){
  return <div className="site-fact"><strong className={value.length>12?'wide-fact':''}>{value}</strong>{caption && <span>{caption}</span>}</div>;
}
function Detail({label,children}:{label:string;children:ReactNode}){
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}
export function GuestSite(props:SiteProps){
  return props.site.visual?<AtelierSite {...props}/>:<CadenceSite {...props}/>;
}
function CadenceSite({site,format,guest,reply,showProgram}:SiteProps){
  const area=useRef<HTMLDivElement>(null);
  const program=useRef<HTMLElement>(null);
  const bar=useRef<HTMLDivElement>(null);
  const [mobile,setMobile]=useState(window.innerWidth<675);
  const small = format ? format==='mobile' : mobile;
  const [scrolled,setScrolled]=useState(false);
  const [active,setActive]=useState('Accueil'); const [menu,setMenu]=useState(false); const [answer,setAnswer]=useState(false);
  useOutside(bar,()=>setMenu(false),menu);
  useEffect(()=>{
    if(format || !area.current) return;
    const obs=new ResizeObserver(entries=>setMobile(entries[0].contentRect.width<675));
    obs.observe(area.current);return()=>obs.disconnect();
  },[format]);
  const {first,second,cover,events}=site;
  const title=couple(site); const date=dateLabel(site.date);
  const actualEvents=events.filter(m=>m.kind!=='other');
  const ceremony=events.some(m=>m.kind==='ceremony'); const reception=events.some(m=>m.kind==='reception');
  const practical=!!(site.dress||site.lodging||site.transport);const schedule=site.schedule && events.length>0;
  useLayoutEffect(()=>{
    const root=area.current, section=program.current;
    if(!showProgram || !root || !section) return;
    const align=()=>{root.scrollTop=section.offsetTop-(root.firstElementChild?.clientHeight||0);};
    align();
    const observer=new ResizeObserver(align);
    observer.observe(root);
    return ()=>observer.disconnect();
  },[showProgram,schedule,format]);
  const links = ['Accueil',site.welcome && 'Notre histoire',ceremony && 'Cérémonie',reception && 'Réception',practical && 'Infos pratiques',schedule && 'Programme',site.music && 'Musique'].filter((item):item is string=>!!item);
  const firstEvent=events[0]; const time=firstEvent?.time;const place=firstEvent?.venue||firstEvent?.address;
  const city=firstEvent?.address.match(/\b\d{5}\s+([^,\n]+)/)?.[1].trim();
  const where=city && firstEvent.venue && firstEvent.venue!==city ? `${firstEvent.venue} · ${city}` : place;
  const dateParts=date ? site.date.split('-').reverse() : [];
  const stamp=[dateParts.join(' · '),city||place].filter(Boolean).join('  —  ');
  const dressTitle=site.dress.match(/^([^.!?\n]{2,34})[.!?]\s+(?=\S)/);
  const joinFirst=first.length<=second.length+1;
  const topName=first && second && joinFirst?`${first} &`:first;
  const bottomName=first && second && !joinFirst?`& ${second}`:second;
  const titleSize=Math.min(10.55,Math.max(4,76/Math.max(topName.length,bottomName.length)));
  const cta = guest && guest.status!=='pending' ? 'Modifier ma réponse' : 'Confirmer ma présence';
  const rsvp=<button className="guest-button" onClick={()=>setAnswer(true)}>{cta}</button>;
  function navigate(key:string){
    const root=area.current;if(!root) return;
    const node=Array.from(root.querySelectorAll<HTMLElement>('[data-anchor]')).find(el=>el.dataset.anchor===key);
    const top=node?node.getBoundingClientRect().top-root.getBoundingClientRect().top+root.scrollTop-(root.firstElementChild?.clientHeight||0):0;
    root.scrollTo({top:key==='Accueil'?0:top,behavior:'smooth'});setActive(key);setMenu(false);
  }
  function onScroll(){
    const root=area.current;if(!root)return;
    setScrolled(root.scrollTop>8);
    let section='Accueil';
    const base=root.getBoundingClientRect().top+root.clientHeight*.32;
    root.querySelectorAll<HTMLElement>('[data-anchor]').forEach(e=>{
      if(e.getBoundingClientRect().top<base)section=e.dataset.anchor||'Accueil';
    });
    setActive(section);
  }
  return <div className={'guest-site '+(small?'site-mobile ':'site-desktop ')+(reply?'site-live':'site-preview')}>
    <div className="site-scroll" ref={area} onScroll={onScroll}>
      <div ref={bar} className={'site-bar '+(scrolled||menu?'solid':'')}>
        <button className="monogram" onClick={()=>navigate('Accueil')} aria-label="Accueil">
          <svg aria-hidden="true" viewBox="0 0 40 26" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12.5" cy="13" r="11.3"/><circle cx="27.5" cy="13" r="11.3"/><circle cx="20" cy="4.6" r="1.7" fill="#e96d3b" stroke="none"/></svg>
          <span>{title}</span>
        </button>
        <span className="site-stamp">{stamp}</span>
        <div className="site-actions">
          <button className="site-rsvp" onClick={()=>{setMenu(false);setAnswer(true);}}>RSVP</button>
          {links.length>1 && <button className="site-burger" aria-label="Menu du site" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>}
        </div>
        {menu && <nav>{links.map(key=><button key={key} aria-current={key===active?'location':undefined} onClick={()=>navigate(key)}>{key}</button>)}</nav>}
      </div>
      <section className={'site-hero '+(!cover?'no-image':'')}>
        {cover && <img className="site-cover" src={cover} alt="" fetchPriority="high"/>}
        <div className="hero-intro">
          <dl className="site-details">
            {title && <Detail label="Mariage de">{title}</Detail>}
            {(date||time) && <Detail label="Quand">{dateLabel(site.date,false)}{time && <span>{firstEvent.name} à {hour(time)}</span>}</Detail>}
            {place && <Detail label="Où">{small?where:place}</Detail>}
          </dl>
          {site.welcome && <button className="hero-story" onClick={()=>navigate('Notre histoire')}>Un peu de notre histoire</button>}
        </div>
        <div className="site-hero-content">
          {title && <h1 aria-label={title} style={{fontSize:`${titleSize*(small?1.98:1)}cqw`}}><span>{topName}</span> <span>{bottomName}</span></h1>}
          <div className="hero-reply">
            <p>Un jour pour se dire oui.{date && <span>{date}</span>}{where && <span>{where}</span>}</p>
            {rsvp}
            {schedule && <button className="hero-schedule" onClick={()=>navigate('Programme')}>Programme du jour J <ArrowDown/></button>}
          </div>
        </div>
      </section>
      {(date||time||place) && <section className="site-facts">
        {date && <Fact value={dateParts.map(part=>part.slice(-2)).join('.')} caption={date}/>}
        {time && <Fact value={hour(time)} caption={firstEvent.name}/>}
        {place && <Fact value={city||place} caption={city?firstEvent.venue:firstEvent.venue?firstEvent.address:''}/>}
      </section>}
      {site.welcome && <section className="site-welcome site-section chapter" data-anchor="Notre histoire">
        <div><p className="site-label">Notre histoire</p><h2>Il était une fois,<br/>nous deux.</h2><p>{site.welcome}</p></div>
        <div className="story-photo"><img src="/images/cafe.webp" alt="" loading="lazy"/><span/></div>
      </section>}
      {(actualEvents.length>0 || practical) && <>
        <section className="day-banner site-section chapter">
          <div><p className="site-label">Le jour J</p><h2>Tout ce qu’il<br/>faut savoir.</h2></div>
          <div>{date && <p>{date}</p>}{where && <p>{where}</p>}{rsvp}</div>
        </section>
        <div className="site-events">
          {actualEvents.map(m=><section key={m.id} data-anchor={m.kind==='ceremony'?'Cérémonie':'Réception'} className="event-block site-section">
            <img src={m.kind==='ceremony'?'/images/ceremonie.webp':'/images/reception.webp'} alt="" loading="lazy"/>
            <div className="event-info">
              <p className="site-label">{m.kind==='ceremony'?'Cérémonie':'Réception'}</p><h2>{m.name}</h2>
              {m.description && <p>{m.description}</p>}
              <dl className="site-details">
                {m.time && <Detail label="Heure">{hour(m.time)}</Detail>}
                {m.venue && <Detail label="Lieu">{m.venue}</Detail>}
                {m.address && <Detail label="Adresse"><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.address)} rel="noreferrer" target="_blank" aria-label={'Itinéraire : '+m.address}>{m.address} <ArrowUpRight/></a></Detail>}
              </dl>
            </div>
          </section>)}
          {practical && <section data-anchor="Infos pratiques" className="practical event-block site-section">
            <img src={site.dress?'/images/tenue.webp':'/images/villa.webp'} alt="" loading="lazy"/>
            <div className="event-info">
              <p className="site-label">{site.dress?'Dress code':'Infos pratiques'}</p>
              <h2>{dressTitle?.[1] || (site.dress?'Tenue conseillée':'Préparer votre venue')}</h2>
              {site.dress && <p>{site.dress.slice(dressTitle?.[0].length||0)}</p>}
              <dl className="site-details">
                {site.transport && <Detail label="Transport">{site.transport}</Detail>}
                {site.lodging && <Detail label="Hébergement">{site.lodging}</Detail>}
              </dl>
            </div>
          </section>}
        </div>
      </>}
      {schedule && <section ref={program} className="guest-day site-section chapter" data-anchor="Programme">
        <div><p className="site-label">Le programme du jour J</p><h2>Une journée<br/>inoubliable.</h2>
          {date && <p>{date}</p>}
          <img className="day-photo" src={reception?'/images/soiree.webp':'/images/villa.webp'} alt="" loading="lazy"/>
        </div>
        <ol className="guest-timeline">{events.map((m,index)=>{
          const previous=events[index-1];
          const changedPlace=m.venue!==previous?.venue || m.address!==previous?.address;
          return <li key={m.id}>
            <TimelineMoment time={hour(m.time)} name={m.name} venue={changedPlace||m.kind!=='other'||!m.description?m.venue:undefined}>
              {changedPlace && m.kind==='other' && m.address && <span>{m.address}</span>}
              {m.kind==='other' && m.description && <span>{m.description}</span>}
            </TimelineMoment>
          </li>;
        })}</ol>
      </section>}
      {site.music && <Music reply={reply} song={guest?.song}/>}
      <footer className="site-end site-section">{title && <h2>{title}</h2>}{rsvp}</footer>
    </div>
    {answer && <AnswerForm guest={guest} reply={reply} close={()=>setAnswer(false)}/>}
  </div>;
}
export function Invitation({code}:{code:string}) {
  const [data,setData]=useState<{site:SiteData;guest:Answer}>();const [error,setError]=useState('');
  const [locked,setLocked]=useState(false);const [password,setPassword]=useState('');const [checking,setChecking]=useState(false);
  const access=new URLSearchParams(window.location.hash.slice(1)).get('acces') || '';
  const read=useCallback((secret:string)=>request<{site:SiteData;guest:Answer}|{locked:true}>('/api/invitation?code='+encodeURIComponent(code),'GET',undefined,secret),[code]);
  const load=useCallback((pwd='')=>{
    const secret=pwd?access+':'+encodeURIComponent(pwd):access;
    void read(secret).then(result=>{
      if('locked' in result){setLocked(true);if(pwd)setError('Mot de passe incorrect.');return;}
      setData(result);setLocked(false);setError('');
      document.title=couple(result.site)||'Notre mariage';
    }).catch(e=>setError(errorText(e))).finally(()=>setChecking(false));
  },[read,access]);
  useEffect(()=>{load();},[load]);
  async function reply(body:object){
    const secret=password?access+':'+encodeURIComponent(password):access;
    await request('/api/invitation','POST',{code,...body},secret);
    const next=await read(secret);
    if('locked' in next){setLocked(true);setData(undefined);return;}
    setData(next);
  }
  if(locked)return <main className="invitation-lock"><form className="step-stack" onSubmit={e=>{e.preventDefault();setChecking(true);setError('');load(password);}}>
    <LockKeyhole/><h1>Invitation privée</h1><p>Entrez le mot de passe transmis par les mariés.</p>
    <Field label="Mot de passe" value={password} onChange={setPassword} type="password" required max={128}/>
    {error && <p role="alert" className="form-error">{error}</p>}
    <button disabled={checking} className="btn primary">{checking && <Spinner/>}Ouvrir l’invitation</button>
  </form></main>;
  if(!data)return <Loading error={error} retry={()=>{setError('');load();}}/>;
  return <main className="invitation-page"><GuestSite {...data} reply={reply}/></main>;
}

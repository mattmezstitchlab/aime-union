import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { ArrowUpRight, Camera, Check, ChevronDown, Coffee, Copy, Flower2, ImagePlus, Landmark, Music2, PartyPopper, Utensils, Wine } from 'lucide-react';
import type { Answer, Format, PublicMoment, SiteData } from '../lib/types';
import { couple, dateLabel, errorText, hour } from '../lib/common';
import { fonts, themes, validLink, type Block, type StudioDraft, type Visual } from '../lib/atelier';
import { Modal, Spinner } from './UI';
import '../styles/stationery.css';

interface InlineEditor {
  draft:StudioDraft;
  block?:Block;
  change:(draft:StudioDraft)=>void;
  photo:(onReady:(src:string)=>void)=>void;
}
interface BookProps {
  site:SiteData; format?:Format; guest?:Answer; reply?:(body:object)=>Promise<void>;
  showProgram?:boolean; editing?:InlineEditor;
}
function Inline({label,value,change,fallback='',multi=false,max=160}:{label:string;value:string;change?:(v:string)=>void;fallback?:string;multi?:boolean;max?:number}){
  if(!change)return <>{value||fallback}</>;
  const attrs={className:'letter-input'+(fallback?'':' letter-optional'),'aria-label':label,value,placeholder:fallback||label,maxLength:max,autoComplete:'off'};
  return multi?<textarea {...attrs} rows={1} onChange={e=>change(e.target.value)}/>:<input {...attrs} onChange={e=>change(e.target.value)}/>;
}
function Countdown({date,time}:{date:string;time:string}){
  const [now,setNow]=useState(Date.now);
  const end=new Date(`${date}T${time||'00:00'}:00`).getTime();
  useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
  const seconds=Math.floor((end-now)/1000);
  if(!(seconds>0))return null;
  const part=(n:number,title:string)=><div><strong>{String(n).padStart(2,'0')}</strong><small>{title}</small></div>;
  return <div className="letter-clock" role="timer">{part(Math.floor(seconds/86400),'Jours')}{part(Math.floor(seconds/3600)%24,'Heures')}{part(Math.floor(seconds/60)%60,'Min')}{part(seconds%60,'Sec')}</div>;
}
function Response({site,guest,reply,visual}:{site:SiteData;guest?:Answer;reply?:BookProps['reply'];visual:Visual}){
  const [status,setStatus]=useState(guest?.status??'pending');
  const [diet,setDiet]=useState(guest?.diet??'');const [song,setSong]=useState(guest?.song??'');
  const [adults,setAdults]=useState(guest?.extra?.adults??1);const [kids,setKids]=useState(guest?.extra?.kids??0);
  const [message,setMessage]=useState(guest?.extra?.message??'');const [brunch,setBrunch]=useState(guest?.extra?.brunch??false);
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [sent,setSent]=useState(false);
  const {text,questions:q}=visual;
  async function submit(e:FormEvent){
    e.preventDefault();if(status==='pending')return setError('Indiquez si vous serez présent.');
    setBusy(true);setError('');
    try{if(reply)await reply({mode:'answer',status,diet,song,adults,kids,brunch,message});setSent(true);}catch(err){setError(errorText(err));}finally{setBusy(false);}
  }
  if(sent)return <div className="letter-success"><Check/><h3>{text.thanksTitle||'Merci pour votre réponse !'}</h3><p>{reply?(text.thanks||'Votre réponse a été transmise aux mariés.'):'Simulation terminée. Aucune réponse n’a été envoyée.'}</p><button onClick={()=>setSent(false)}>Modifier ma réponse</button></div>;
  return <form onSubmit={submit} className="letter-form">
    {guest?.name && <strong>{guest.name}</strong>}
    <fieldset><legend>Présence</legend><div className="letter-pair">
      <button type="button" aria-pressed={status==='yes'} onClick={()=>{setStatus('yes');setError('');}}>Oui, avec joie</button>
      <button type="button" aria-pressed={status==='no'} onClick={()=>{setStatus('no');setError('');}}>Non, cette fois</button>
    </div></fieldset>
    {status==='yes' && <>
      {q.party && <div className="letter-pair"><label>Adultes<input required type="number" min={1} max={20} value={adults} onChange={e=>setAdults(+e.target.value)}/></label><label>Enfants<input required type="number" min={0} max={20} value={kids} onChange={e=>setKids(+e.target.value)}/></label></div>}
      {q.diet && <label>Besoins alimentaires<textarea rows={2} maxLength={500} placeholder="Allergies, régimes ou intolérances" value={diet} onChange={e=>setDiet(e.target.value)}/></label>}
      {q.brunch && <label className="letter-check"><input type="checkbox" checked={brunch} onChange={e=>setBrunch(e.target.checked)}/>Je serai au brunch du lendemain</label>}
      {site.music && <label>Chanson préférée<input value={song} maxLength={200} onChange={e=>setSong(e.target.value)} placeholder="Titre et artiste"/></label>}
    </>}
    {q.message && <label>Un mot pour les mariés<textarea value={message} rows={2} maxLength={500} onChange={e=>setMessage(e.target.value)}/></label>}
    <button className="letter-primary" disabled={busy}>{busy && <Spinner/>}{reply?'Envoyer ma réponse':'Simuler ma réponse'}</button>
    {text.deadline && <p>Merci de répondre avant le {dateLabel(text.deadline,false)}.</p>}
    {!reply && <p>Mode aperçu : les réponses ne sont pas enregistrées.</p>}
    {error && <p role="alert">{error}</p>}
  </form>;
}
const symbols:Record<string,ReactNode>={landmark:<Landmark/>,wine:<Wine/>,flower:<Flower2/>,coffee:<Coffee/>,music:<Music2/>,camera:<Camera/>,utensils:<Utensils/>,party:<PartyPopper/>};
export function AtelierSite({site,guest,reply,format,editing:ed,showProgram}:BookProps){
  const visual=site.visual!;const {theme,text}=visual;const palette=themes[theme];const font=fonts[visual.font];
  const [lightbox,setLightbox]=useState<number>();const [copied,setCopied]=useState(false);const [manual,setManual]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const draft=ed?.draft;const raw=draft?.settings.visual??visual;
  const {events,first,second,date,cover}=site;
  const venues=events.filter(m=>m.kind!=='other');const start=events[0];
  const label=dateLabel(date);const dateText=text.dateText||label;
  const address=start?.address||'';const town=address.match(/\b\d{5}\s+([^,\n]+)/)?.[1]?.trim();
  const place=start?.venue||address;const city=text.city||town||'';
  const has=(block:Block)=>!visual.hidden.includes(block);
  const rsvp=has('rsvp');
  function update(v:Partial<Visual>){if(ed && draft)ed.change({...draft,settings:{...draft.settings,visual:{...raw,...v}}});}
  function shared(key:'first'|'second'|'cover'|'venue',v:string){if(ed && draft)ed.change({...draft,details:{...draft.details,[key]:v}});}
  function updateEvent(id:string,key:'name'|'description'|'venue'|'time',v:string){
    if(!ed||!draft)return;
    if(key==='venue' && draft.moments.find(m=>m.id===id)?.atVenue)return shared('venue',v);
    ed.change({...draft,moments:draft.moments.map(m=>m.id===id?{...m,[key]:v}:m)});
  }
  const caption=(k:string,fallback:string,title:string,multi=false)=><Inline label={title} value={raw.text[k]||''} fallback={fallback} multi={multi} max={multi?1200:160} change={ed?v=>update({text:{...raw.text,[k]:v}}):undefined}/>;
  const field=(k:'welcome'|'transport'|'lodging'|'dress',title:string)=><Inline label={title} value={draft?.settings[k]??site[k]} multi max={k==='welcome'?2000:1200} change={ed&&draft?v=>ed.change({...draft,settings:{...draft.settings,[k]:v}}):undefined}/>;
  function photo(src:string,onReady:(value:string)=>void,alt=''){
    const safe=src==='/images/couverture.webp'||src.startsWith('data:image/jpeg;base64,')||validLink(src);
    return <div className="letter-image">{safe && <img src={src} alt={alt}/>}{ed && <button type="button" className="letter-upload" onClick={()=>ed.photo(onReady)}><ImagePlus/>Photo</button>}</div>;
  }
  function moment(m:PublicMoment,k:'time'|'name'|'venue'|'description',title:string){
    const original=draft?.moments.find(x=>x.id===m.id);
    const value=original?(k==='venue'&&original.atVenue?draft?.details.venue||'':original[k]):m[k];
    if(k==='time')return ed?<input className="letter-input" aria-label="Heure" type="time" value={value} onChange={e=>updateEvent(m.id,k,e.target.value)}/>:hour(value);
    return <Inline label={title} value={value} multi={k==='description'} max={k==='name'?90:k==='venue'?120:1200} change={ed?v=>updateEvent(m.id,k,v):undefined}/>;
  }
  const name=(k:'first'|'second')=>{
    const value=draft?.details[k]??site[k];
    return <span className="letter-name" style={{fontSize:`${Math.min(1,10/Math.max(value.length,1))}em`}}><Inline label={k==='first'?'Prénom 1':'Prénom 2'} value={value} max={45} change={ed?v=>shared(k,v):undefined}/></span>;
  };
  useLayoutEffect(()=>{
    const el=root.current?.querySelector<HTMLElement>('[data-block="schedule"]');
    if(showProgram && el && root.current)root.current.scrollTop=el.offsetTop;
  },[showProgram,format]);
  function jumpToForm(){const el=root.current?.querySelector<HTMLElement>('.block-rsvp');if(el)root.current?.scrollTo({top:el.offsetTop,behavior:'smooth'});}
  const hero=<section className="letter-hero" data-block="hero">
    {photo(cover,v=>shared('cover',v))}
    <div className="letter-names">
      <div className="letter-label">{caption('kicker',date?date.split('-').reverse().join(' · '):'','Surtitre')}</div>
      <h1>{(first||ed) && name('first')}{((first&&second)||ed) && <i>&</i>}{(second||ed) && name('second')}</h1>
      <div className="letter-ornament"><span/></div>
      {(date||text.dateText||ed) && <div className="letter-date">{caption('dateText',label,'Date affichée')}</div>}
      {place && <div className="letter-place">{moment(start,'venue','Lieu')}{!start.venue&&!ed && address}{city && city!==place && <> · {caption('city',town||'','Ville')}</>}</div>}
      {date && visual.countdown && <Countdown date={date} time={start?.time}/>}
      {rsvp && <button className="letter-jump" type="button" onClick={jumpToForm}>{guest && guest.status!=='pending'?'Modifier ma réponse':'Confirmer ma présence'}<ChevronDown/></button>}
    </div>
  </section>;
  const sections:Partial<Record<Block,ReactNode>>={hero};
  if(site.welcome||visual.stories.length||ed)sections.welcome=<section data-block="welcome" className="letter-section">
    <p className="letter-label">{caption('storyLabel','Notre histoire','Surtitre de l’histoire')}</p>
    <h2>{caption('storyTitle','Il était une fois, nous deux.','Titre de l’histoire')}</h2>
    <p>{field('welcome','Mot d’accueil')}</p>
    {visual.stories.map((story,i)=>{
      const change=(k:keyof typeof story)=>(v:string)=>update({stories:raw.stories.map((s,index)=>index===i?{...s,[k]:v}:s)});
      return <article key={i} className="letter-milestone"><small><Inline label="Date" value={story.when} max={80} change={ed&&change('when')}/></small><h3><Inline label="Titre" value={story.title} change={ed&&change('title')}/></h3><p><Inline label="Texte" multi max={1200} value={story.text} change={ed&&change('text')}/></p>{story.photo && photo(story.photo,change('photo'))}</article>;
    })}
  </section>;
  if(site.schedule && events.length)sections.schedule=<section data-block="schedule" className="letter-section">
    <p className="letter-label">{caption('dayLabel','La journée','Surtitre du programme')}</p><h2>{caption('dayTitle','Programme','Titre du programme')}</h2>
    {(text.dayIntro||ed) && <p>{caption('dayIntro','','Introduction du programme',true)}</p>}
    {events.map(m=><article className="letter-moment" key={m.id}>{symbols[visual.icons[m.id]]|| (m.kind==='ceremony'?<Landmark/>:m.kind==='reception'?<Utensils/>:<Wine/>)}<div><small>{moment(m,'time','Heure')}</small><h3>{moment(m,'name','Moment')}</h3><p>{moment(m,'venue','Lieu')}</p>{!m.venue&&m.address && <p>{m.address}</p>}{(ed||m.description)&&<p>{moment(m,'description','Détail')}</p>}</div></article>)}
  </section>;
  if(venues.length||site.dress||site.transport||site.lodging||visual.hotels.length)sections.practical=<section data-block="practical" className="letter-section letter-wide">
    <p className="letter-label">Venir</p><h2>{caption('practicalTitle','Infos pratiques','Titre des infos pratiques')}</h2>
    <div className="letter-venues">
      {venues.map(m=><article key={m.id}><small>{m.name}{m.time && ' · '+hour(m.time)}</small><h3>{moment(m,'venue','Lieu')}</h3><p>{m.address}</p>{!site.schedule && m.description && <p>{m.description}</p>}
        {m.address && <div className="letter-directions"><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.address)} target="_blank" rel="noreferrer">Itinéraire <ArrowUpRight/></a><a href={'https://www.waze.com/ul?q='+encodeURIComponent(m.address)} target="_blank" rel="noreferrer">Waze <ArrowUpRight/></a></div>}
      </article>)}
      {site.dress && <article><h3>{caption('dressTitle','Tenue','Titre de la tenue')}</h3><p>{field('dress','Tenue')}</p></article>}
      {(site.lodging||visual.hotels.length>0) && <article><h3>Où dormir</h3>{site.lodging && <p>{field('lodging','Hébergement')}</p>}{visual.hotels.map((h,i)=><div key={i}><strong>{h.name}</strong><p>{h.detail}</p>{validLink(h.url) && <a href={h.url} target="_blank" rel="noreferrer">Voir <ArrowUpRight/></a>}</div>)}</article>}
    </div>{site.transport && <p>{field('transport','Accès et transport')}</p>}
  </section>;
  sections.rsvp=<section className="letter-section" data-block="rsvp"><p className="letter-label">Réponse</p><h2>{caption('rsvpTitle','Vous serez des nôtres ?','Titre de confirmation')}</h2>{(text.rsvpIntro||ed)&&<p>{caption('rsvpIntro','','Introduction de la confirmation',true)}</p>}<Response site={site} guest={guest} reply={reply} visual={visual}/></section>;
  if(ed?.block==='gifts'||text.giftNote||text.giftUrl||(visual.bank&&text.iban))sections.gifts=<section className="letter-section" data-block="gifts">
    <p className="letter-label">Si vous le souhaitez</p><h2>{caption('giftTitle','Liste & cagnotte','Titre de la liste')}</h2><p>{caption('giftNote','','Texte de la liste',true)}</p>
    {validLink(text.giftUrl) && <a href={text.giftUrl} className="letter-primary" target="_blank" rel="noreferrer">{text.giftLabel||'Voir la cagnotte'} <ArrowUpRight/></a>}
    {visual.bank && text.iban && <article className="letter-bank"><small>Virement</small><h3>{text.holder}</h3><p>{text.iban}</p><button onClick={async()=>{try{await navigator.clipboard.writeText(text.iban.replace(/\s/g,''));setCopied(true);}catch{setManual(true);}}}>{copied?<Check/>:<Copy/>}{copied?'IBAN copié':'Copier l’IBAN'}</button>{manual && <input readOnly aria-label="IBAN" value={text.iban} onFocus={e=>e.target.select()}/>}</article>}
  </section>;
  if(ed?.block==='gallery'||visual.photos.some(p=>p.photo))sections.gallery=<section className="letter-section letter-wide" data-block="gallery"><p className="letter-label">En images</p><h2>{caption('galleryTitle','Quelques lumières','Titre de la galerie')}</h2><div className="letter-gallery">
    {ed&&!visual.photos.some(p=>p.photo)&&<button className="letter-add" onClick={()=>ed.photo(src=>update({photos:[{photo:src,caption:raw.photos[0]?.caption||''},...raw.photos.slice(1)]}))}><ImagePlus/> Ajouter une photo</button>}
    {visual.photos.map((x,i)=>x.photo && <figure key={i}>{ed?photo(x.photo,v=>update({photos:raw.photos.map((p,n)=>n===i?{...p,photo:v}:p)}),x.caption):<button onClick={()=>setLightbox(i)} aria-label={x.caption||`Photo ${i+1}`}><img loading="lazy" src={x.photo} alt={x.caption}/></button>}{x.caption&&<figcaption>{x.caption}</figcaption>}</figure>)}
  </div></section>;
  if(ed?.block==='faq'||visual.faq.length)sections.faq=<section className="letter-section" data-block="faq"><p className="letter-label">Questions</p><h2>{caption('faqTitle','Avant de venir','Titre de la FAQ')}</h2>
    {ed&&!visual.faq.length&&<button className="letter-add" onClick={()=>update({faq:[{question:'',answer:''}]})}>+ Ajouter une question</button>}
    {visual.faq.map((item,i)=>{
    const change=(k:'question'|'answer')=>(v:string)=>update({faq:raw.faq.map((f,n)=>n===i?{...f,[k]:v}:f)});
    return ed?<article key={i}><h3><Inline label="Question" value={item.question} change={change('question')}/></h3><Inline multi max={1200} label="Réponse" value={item.answer} change={change('answer')}/></article>:<details key={i}><summary>{item.question}</summary><p>{item.answer}</p></details>;
  })}</section>;
  return <div className={'letter-site letter-'+theme+(format==='desktop'?' letter-desktop':'')} style={{'--paper-color':palette.paper,'--panel-color':palette.panel,'--main-color':visual.primary,'--detail-color':visual.accent,'--heading-font':`'${font.display}',serif`,'--text-font':`'${font.body}',sans-serif`} as CSSProperties}>
    <div className="letter-scroll" ref={root}>
      {visual.order.map(key=>has(key)&&sections[key]?<div key={key} className={'letter-block block-'+key}>{sections[key]}</div>:null)}
      <footer><h2>{couple(site)}</h2>{dateText && <p>{dateText}</p>}{rsvp && <button className="letter-primary" onClick={jumpToForm}>{guest && guest.status!=='pending'?'Modifier ma réponse':'Confirmer ma présence'}</button>}</footer>
    </div>
    {lightbox!==undefined&&visual.photos[lightbox]&&<Modal title={visual.photos[lightbox].caption||`Photo ${lightbox+1}`} close={()=>setLightbox(undefined)} wide><img className="max-h-[70dvh] w-full object-contain" src={visual.photos[lightbox].photo} alt={visual.photos[lightbox].caption}/></Modal>}
  </div>;
}

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowUp, Check, ChevronDown, ChevronUp, Download, Eye, EyeOff, ImagePlus, LayoutList, LockKeyhole, Monitor, Palette, Pencil, Plus, Save, Settings2, Share2, Smartphone, Trash2, UsersRound, X } from 'lucide-react';
import { siteFor } from '../../shared/site.js';
import { blocks, enabled, fonts, prepareDraft, slugify, startDesign, themes, validLink, type Block, type StudioChange, type StudioDraft, type Visual } from '../lib/atelier';
import { couple, dateLabel, errorText, hour, preparePhoto, request, sorted } from '../lib/common';
import type { Controls, Format, Guest, Moment } from '../lib/types';
import { Confirmation, Field, Layer, Modal, Spinner, Toggle } from './UI';
import { MomentDialog } from './Editor';
import { GuestChoice } from './Previews';
import { AtelierSite } from './AtelierSite';
import '../styles/atelier.css';

type ChangeVisual=(patch:Partial<Visual>)=>void;
type ChoosePhoto=(callback:(url:string)=>void)=>void;
const tabs={theme:{name:'Thème',icon:Palette},blocks:{name:'Blocs',icon:LayoutList},guests:{name:'Invités',icon:UsersRound},settings:{name:'Réglages',icon:Settings2}};
function Switch({label,value,set}:{label:string;value:boolean;set:(value:boolean)=>void}){
  return <div className="switch-line"><span>{label}</span><Toggle label={label} value={value} onChange={set}/></div>;
}
function ThemePanel({visual:v,update}:{visual:Visual;update:ChangeVisual}){
  return <div className="studio-themes">
    <h2>Ambiance</h2><p className="studio-help">Choisissez un thème et ajustez les couleurs et les typographies. Enregistrez pour l’appliquer au brouillon, sans le publier.</p>
    <div className="studio-swatches">{Object.entries(themes).map(([id,t])=><button key={id} aria-pressed={id===v.theme} style={{background:t.paper}} onClick={()=>update({theme:id as Visual['theme'],primary:t.primary,accent:t.accent,font:t.font})}>
      <span className="color-strip"><i style={{background:t.primary}}/><i style={{background:t.accent}}/><i style={{background:t.panel}}/></span>
      <strong>{t.title}</strong><small>{t.note}</small>
    </button>)}</div>
    <h2>Couleurs</h2><div className="field-pair"><label className="field">Principale<input type="color" value={v.primary} onChange={e=>update({primary:e.target.value})}/></label><label className="field">Accent<input type="color" value={v.accent} onChange={e=>update({accent:e.target.value})}/></label></div>
    <h2>Typographies</h2><div className="studio-fonts">{Object.entries(fonts).map(([id,font])=><button key={id} aria-pressed={v.font===id} onClick={()=>update({font:id as Visual['font']})}>
      <span><strong>{font.title}</strong><small>{font.note}</small></span><span style={{fontFamily:`'${font.display}',serif`}}>Aa</span>
    </button>)}</div>
  </div>;
}
function ImageField({label,value,onChange,photo}:{label:string;value:string;onChange:(v:string)=>void;photo:ChoosePhoto}){
  const local=value.startsWith('data:')||value.startsWith('/images/');
  return <div className="studio-image-field"><Field label={label} value={local?'':value} onChange={onChange} type="url" max={2048} placeholder="Lien HTTPS ou import"/>
    {value && !local && !validLink(value) && <small className="form-error">Saisissez une adresse HTTPS complète.</small>}
    <div>{value && (local||validLink(value)) && <img src={value} alt=""/>}<button className="btn secondary" onClick={()=>photo(onChange)}><ImagePlus/>Importer</button>{value && <button className="icon-btn" aria-label={'Retirer : '+label} onClick={()=>onChange('')}><X/></button>}</div>
  </div>;
}
function Entry({label,remove,children}:{label:string;remove:()=>void;children:ReactNode}){
  return <div className="studio-entry"><div><strong>{label}</strong><button className="icon-btn" aria-label={'Supprimer : '+label} onClick={remove}><Trash2/></button></div>{children}</div>;
}
function BlockPanel({draft,change,update,photo,select,block}:{draft:StudioDraft;change:StudioChange;update:ChangeVisual;photo:ChoosePhoto;select:(b:Block)=>void;block:Block}){
  const {details:d,settings:s,moments}=draft;const v=s.visual;
  const [moment,setMoment]=useState<Moment|null>();
  const tools=useRef<HTMLDivElement>(null);const list=useRef<HTMLDivElement>(null);
  const patchDetails=(k:keyof typeof d)=>(value:string)=>change({...draft,details:{...d,[k]:value}});
  const patchContent=(k:'welcome'|'dress'|'lodging'|'transport')=>(value:string)=>change({...draft,settings:{...s,[k]:value}});
  const section=(k:keyof typeof s.sections,value:boolean)=>change({...draft,settings:{...s,sections:{...s.sections,[k]:value}}});
  function copy(k:string,label:string,placeholder?:string,rows?:number,type='text'){
    return <Field label={label} type={type} rows={rows} placeholder={placeholder} value={v.text[k]||''} max={rows?1200:160} onChange={value=>update({text:{...v.text,[k]:value}})}/>;
  }
  function toggle(k:Block){
    if(k==='welcome'||k==='schedule'||k==='practical')section(k,!s.sections[k]);
    else update({hidden:enabled(s,k)?[...v.hidden,k]:v.hidden.filter(x=>x!==k)});
  }
  function move(i:number,step:number){
    const order=[...v.order];[order[i],order[i+step]]=[order[i+step],order[i]];update({order});
  }
  function editMoment(m:Moment){change({...draft,moments:sorted([...moments.filter(x=>x.id!==m.id),m])});setMoment(undefined);}
  function eventControl(m:Moment){
    return <div key={m.id} className="studio-event">
      <div><button title="Modifier ce moment" onClick={()=>setMoment(m)}><span>{hour(m.time)} {m.name}<small>{m.atVenue?d.venue:m.venue}</small></span><Pencil/></button>
        <button className="icon-btn" aria-label={(m.visible?'Masquer ':'Afficher ')+m.name} onClick={()=>editMoment({...m,visible:!m.visible})}>{m.visible?<Eye/>:<EyeOff/>}</button>
      </div>
      {block==='schedule' && <label className="field">Icône<select value={v.icons[m.id]||''} onChange={e=>update({icons:{...v.icons,[m.id]:e.target.value}})}><option value="">Automatique</option><option value="landmark">Monument</option><option value="flower">Fleur</option><option value="wine">Verre</option><option value="utensils">Repas</option><option value="music">Musique</option><option value="coffee">Café</option><option value="party">Fête</option><option value="camera">Photo</option></select></label>}
    </div>;
  }
  const option=(k:keyof Visual['questions'],label:string)=><Switch label={label} value={v.questions[k]} set={val=>update({questions:{...v.questions,[k]:val}})}/>;
  return <div ref={list}>
    <h2>Sections</h2><p className="studio-help">Affichez, masquez ou déplacez les blocs. Sélectionnez un bloc pour le modifier.</p>
    <div className="studio-order">{v.order.map((k,i)=>{
      const visible=enabled(s,k);const label=blocks[k];
      return <div key={k} className={block===k?'selected':''}>
        <button className="block-name" aria-pressed={block===k} onClick={()=>{select(k);requestAnimationFrame(()=>tools.current?.scrollIntoView({block:'start',behavior:'smooth'}));}}>{label}</button>
        <button aria-label={(visible?'Masquer ':'Afficher ')+label} title={visible?'Masquer':'Afficher'} onClick={()=>toggle(k)}>{visible?<Eye/>:<EyeOff/>}</button>
        <button aria-label={'Monter '+label} title="Monter" disabled={i===0} onClick={()=>move(i,-1)}><ChevronUp/></button>
        <button aria-label={'Descendre '+label} title="Descendre" disabled={i===v.order.length-1} onClick={()=>move(i,1)}><ChevronDown/></button>
      </div>;
    })}</div>
    <div ref={tools} className="studio-content" key={block}>
      <div className="studio-split"><h3>{blocks[block]}</h3><button aria-label="Revenir aux sections" className="icon-btn" onClick={()=>list.current?.scrollIntoView({behavior:'smooth'})}><ArrowUp/></button></div>
      {!enabled(s,block) && <button className="hidden-block" onClick={()=>toggle(block)}><EyeOff/>Bloc masqué · Afficher</button>}
      {block==='hero' && <>
        {copy('kicker','Surtitre',d.date?d.date.split('-').reverse().join(' · '):'')}
        <div className="field-pair"><Field label="Prénom 1" value={d.first} onChange={patchDetails('first')} max={45} missing/><Field label="Prénom 2" value={d.second} onChange={patchDetails('second')} max={45} missing/></div>
        <Field label="Date du mariage" type="date" value={d.date} onChange={patchDetails('date')} missing/>
        {copy('dateText','Date affichée',dateLabel(d.date))}
        <Field label="Lieu principal" value={d.venue} onChange={patchDetails('venue')} missing max={120}/>
        {copy('city','Ville','Déduite de l’adresse')}
        <Field label="Adresse" value={d.address} onChange={patchDetails('address')} missing max={300}/>
        <ImageField label="Photo principale" value={d.cover} onChange={patchDetails('cover')} photo={photo}/>
        <Switch label="Compte à rebours" value={v.countdown} set={countdown=>update({countdown})}/>
        <p className="studio-help">Les prénoms, la date, le lieu et la couverture sont partagés avec votre espace Cadence. Les champs vides restent masqués.</p>
      </>}
      {block==='welcome' && <>
        {copy('storyLabel','Surtitre','Notre histoire')}{copy('storyTitle','Titre','Il était une fois, nous deux.')}
        <Field label="Mot d’accueil" value={s.welcome} onChange={patchContent('welcome')} rows={5} missing max={2000}/>
        {v.stories.map((item,i)=>{
          const put=(k:keyof typeof item)=>(value:string)=>update({stories:v.stories.map((x,n)=>n===i?{...x,[k]:value}:x)});
          return <Entry key={i} label={'Moment '+(i+1)} remove={()=>update({stories:v.stories.filter((_,n)=>n!==i)})}>
            <Field label="Année" value={item.when} onChange={put('when')} max={80}/><Field label="Titre" value={item.title} onChange={put('title')}/><Field label="Texte" value={item.text} onChange={put('text')} rows={3}/><ImageField label="Photo, facultative" value={item.photo} onChange={put('photo')} photo={photo}/>
          </Entry>;
        })}
        <button className="btn secondary" disabled={v.stories.length>=30} onClick={()=>update({stories:[...v.stories,{when:'',title:'',text:'',photo:''}]})}><Plus/>Ajouter un moment</button>
      </>}
      {block==='schedule' && <>
        {copy('dayLabel','Surtitre','La journée')}{copy('dayTitle','Titre','Programme')}{copy('dayIntro','Introduction','',3)}
        <p className="studio-help">Les étapes viennent du jour J. Seuls les messages destinés aux invités sont affichés.</p>
        {sorted(moments).map(eventControl)}
        <button className="btn secondary" onClick={()=>setMoment(null)}><Plus/>Ajouter une étape</button>
      </>}
      {block==='practical' && <>
        {copy('practicalTitle','Titre','Infos pratiques')}
        <Switch label="Cérémonie" value={s.sections.ceremony} set={v=>section('ceremony',v)}/><Switch label="Réception" value={s.sections.reception} set={v=>section('reception',v)}/>
        {sorted(moments).filter(m=>m.kind!=='other').map(eventControl)}
        {copy('dressTitle','Titre de la tenue','Tenue')}
        <Field label="Dress code" value={s.dress} onChange={patchContent('dress')} rows={3} missing/>
        <Field label="Transport et stationnement" value={s.transport} onChange={patchContent('transport')} rows={3} missing/>
        <Field label="Hébergement" value={s.lodging} onChange={patchContent('lodging')} rows={3} missing/>
        {v.hotels.map((h,i)=>{
          const put=(k:keyof typeof h)=>(value:string)=>update({hotels:v.hotels.map((x,n)=>n===i?{...x,[k]:value}:x)});
          return <Entry key={i} label={'Hébergement '+(i+1)} remove={()=>update({hotels:v.hotels.filter((_,n)=>n!==i)})}>
            <Field label="Nom" value={h.name} onChange={put('name')} missing/><Field label="Détail" value={h.detail} onChange={put('detail')} rows={2}/><Field label="Lien" type="url" value={h.url} max={2048} onChange={put('url')} placeholder="https://"/>
          </Entry>;
        })}
        <button className="btn secondary" disabled={v.hotels.length>=30} onClick={()=>update({hotels:[...v.hotels,{name:'',detail:'',url:''}]})}><Plus/>Ajouter un hébergement</button>
      </>}
      {block==='rsvp' && <>
        {copy('rsvpTitle','Titre','Vous serez des nôtres ?')}{copy('rsvpIntro','Introduction','',3)}{copy('deadline','Date limite','',undefined,'date')}
        {option('party','Adultes et enfants')}{option('diet','Régime alimentaire')}{option('brunch','Brunch du lendemain')}
        <Switch label="Chanson préférée" value={s.sections.music} set={val=>section('music',val)}/>{option('message','Petit mot')}
        {copy('thanksTitle','Titre de confirmation','Merci pour votre réponse !')}{copy('thanks','Message de confirmation','Votre réponse a été transmise aux mariés.',3)}
      </>}
      {block==='gifts' && <>
        {copy('giftTitle','Titre','Liste & cagnotte')}{copy('giftNote','Texte','',3)}{copy('giftLabel','Libellé du lien','Voir la cagnotte')}{copy('giftUrl','Lien de votre cagnotte','https://',undefined,'url')}
        <p className="studio-help">Le lien ouvre votre liste ou cagnotte externe. Aucun paiement n’est encaissé par Cadence.</p>
        <Switch label="Afficher un IBAN" value={v.bank} set={bank=>update({bank})}/>
        {v.bank && <><p className="studio-help">Ces informations seront visibles par tous les destinataires du faire-part après publication.</p>{copy('holder','Titulaire')}{copy('iban','IBAN')}</>}
      </>}
      {block==='gallery' && <>
        {copy('galleryTitle','Titre','Quelques lumières')}
        {v.photos.map((p,i)=>{
          const put=(k:keyof typeof p)=>(value:string)=>update({photos:v.photos.map((x,n)=>n===i?{...x,[k]:value}:x)});
          return <Entry key={i} label={'Photo '+(i+1)} remove={()=>update({photos:v.photos.filter((_,n)=>i!==n)})}><ImageField label="Photo" value={p.photo} onChange={put('photo')} photo={photo}/><Field label="Légende" value={p.caption} onChange={put('caption')}/></Entry>;
        })}
        <button className="btn secondary" disabled={v.photos.length>=40} onClick={()=>update({photos:[...v.photos,{photo:'',caption:''}]})}><Plus/>Ajouter une photo</button>
      </>}
      {block==='faq' && <>
        {copy('faqTitle','Titre','Avant de venir')}
        {v.faq.map((q,i)=>{
          const put=(k:keyof typeof q)=>(value:string)=>update({faq:v.faq.map((x,n)=>n===i?{...x,[k]:value}:x)});
          return <Entry key={i} label={'Question '+(i+1)} remove={()=>update({faq:v.faq.filter((_,n)=>i!==n)})}><Field label="Question" value={q.question} onChange={put('question')} missing/><Field label="Réponse" value={q.answer} onChange={put('answer')} rows={3} missing/></Entry>;
        })}
        <button className="btn secondary" disabled={v.faq.length>=30} onClick={()=>update({faq:[...v.faq,{question:'',answer:''}]})}><Plus/>Ajouter une question</button>
      </>}
    </div>
    {moment!==undefined && <MomentDialog mom={moment||undefined} details={d} save={editMoment} close={()=>setMoment(undefined)} remove={moment?()=>{change({...draft,moments:moments.filter(m=>m.id!==moment.id)});setMoment(undefined);}:undefined}/>}
  </div>;
}

function exportReplies(guests:Guest[]){
  const rows=[['Nom','Présence','Adultes','Enfants','Régime','Brunch','Chanson','Message','Réponse'],...guests.map(g=>[g.name,g.status==='yes'?'Oui':'Non',g.extra?.adults??(g.status==='yes'?1:0),g.extra?.kids??0,g.diet,g.extra?.brunch===undefined?'':g.extra.brunch?'Oui':'Non',g.song,g.extra?.message??'',g.responded_at?dateLabel(g.responded_at,false):''])];
  const text=rows.map(row=>row.map(v=>'"'+String(v).replace(/^(\s*[=+@-])/u,"'$1").replace(/"/g,'""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}));a.download='cadence-reponses.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function GuestPanel({ctrl,guests,view}:{ctrl:Controls;guests:Guest[];view:(id:string)=>void}){
  const [remove,setRemove]=useState<Guest>();
  const replies=guests.filter(g=>g.status!=='pending');const yes=replies.filter(g=>g.status==='yes');const diets=yes.filter(g=>g.diet);
  const stat=(label:string,n:number)=><div><small>{label}</small><strong>{n}</strong></div>;
  return <div className="studio-guests">
    <div className="studio-split"><h2>Réponses</h2><button className="btn primary" onClick={()=>exportReplies(replies)} disabled={!replies.length}><Download/>CSV</button></div>
    <p className="studio-help">Retrouvez ici les réponses des invités. Cliquez sur un nom pour voir son invitation.</p>
    <div className="studio-stats">{stat('Présents',yes.length)}{stat('Absents',replies.length-yes.length)}{stat('Adultes',yes.reduce((n,g)=>n+(g.extra?.adults??1),0))}{stat('Enfants',yes.reduce((n,g)=>n+(g.extra?.kids??0),0))}</div>
    {!!diets.length && <div className="studio-diets"><small>Régimes signalés</small>{diets.map(g=><p key={g.id}>{g.name} — {g.diet}</p>)}</div>}
    <div className="studio-replies">{replies.map(g=><div className="studio-reply" key={g.id}>
      <button onClick={()=>view(g.id)}><strong>{g.name}</strong>{g.responded_at && <small>{dateLabel(g.responded_at,false)}</small>}{g.extra?.adults!==undefined && <small>{g.extra.adults} ad. · {g.extra.kids} enf.</small>}{g.extra?.brunch!==undefined && <small>Brunch : {g.extra.brunch?'Oui':'Non'}</small>}{g.extra?.message&&<small>{g.extra.message}</small>}{g.song&&<small>Chanson : {g.song}</small>}</button>
      <span>{g.status==='yes'?'Oui':'Non'}</span><button className="icon-btn" aria-label={'Effacer la réponse de '+g.name} onClick={()=>setRemove(g)}><Trash2/></button>
    </div>)}{!replies.length && <p className="studio-help">Aucune réponse pour le moment.</p>}</div>
    {remove && <Confirmation title="Effacer cette réponse ?" text={`${remove.name} restera dans la liste des invités, en attente de réponse.`} action="Effacer" danger close={()=>setRemove(undefined)} busy={ctrl.busy} confirm={async()=>{if(await ctrl.changeGuest('PUT',{...remove,status:'pending',extra:undefined,song:'',diet:''}))setRemove(undefined);}}/>}
  </div>;
}

export function Atelier({ctrl,close,initialGuest,publish}:{ctrl:Controls;close:()=>void;initialGuest:string;publish:()=>void}){
  const {w}=ctrl;
  const [draft,setDraft]=useState(()=>startDesign(w));const s=draft.settings;const v=s.visual;
  const [tab,setTab]=useState<keyof typeof tabs>('theme');const [block,setBlock]=useState<Block>('hero');
  const [id,setId]=useState(initialGuest);const [format,setFormat]=useState<Format>('desktop');const [look,setLook]=useState(true);
  const [preview,setPreview]=useState(false);const [changed,setChanged]=useState(false);const [saved,setSaved]=useState(false);
  const [working,setWorking]=useState(false);const [confirm,setConfirm]=useState<'leave'|'reset'|'share'|'restore'>();
  const [guests,setGuests]=useState(w.guests);const [error,setError]=useState('');
  const file=useRef<HTMLInputElement>(null);const photoDone=useRef<((v:string)=>void)|null>(null);
  const panel=useRef<HTMLDivElement>(null);const frame=useRef<HTMLDivElement>(null);
  const busy=working||ctrl.busy;const guest=guests.find(g=>g.id===id);
  const site=siteFor(draft,guest?.access,!preview);
  const project=couple(draft.details)?'Mariage de '+couple(draft.details):'Notre mariage';
  const count=guests.filter(g=>g.status!=='pending').length;
  const mustSet=s.protected && !w.settings.protected;
  const invalidPassword=s.protected && (mustSet || !!s.password) && (s.password?.length||0)<6;
  const change=(next:StudioDraft)=>{setDraft(next);setChanged(true);setSaved(false);setError('');};
  const settings=(patch:Partial<StudioDraft['settings']>)=>change({...draft,settings:{...s,...patch}});
  const update=(patch:Partial<Visual>)=>settings({visual:{...v,...patch}});
  const leave=()=>{if(!busy){if(changed)setConfirm('leave');else close();}};
  const photo:ChoosePhoto=done=>{photoDone.current=done;file.current?.click();};
  async function processPhoto(e:ChangeEvent<HTMLInputElement>){
    const f=e.currentTarget.files?.[0];if(!f)return;e.currentTarget.value='';setWorking(true);setError('');
    try {photoDone.current?.(await preparePhoto(f));}catch(err){setError(errorText(err));}finally{setWorking(false);photoDone.current=null;}
  }
  function jump(key:Block){
    setBlock(key);
    requestAnimationFrame(()=>{
      const section=frame.current?.querySelector<HTMLElement>(`.block-${key}`);
      const root=frame.current?.querySelector('.letter-scroll');
      if(section&&root)root.scrollTo({top:section.offsetTop,behavior:'smooth'});
    });
  }
  function showTab(next:keyof typeof tabs){setTab(next);panel.current?.scrollTo(0,0);if(next==='theme')jump('hero');}
  useEffect(()=>{
    if(tab!=='guests')return;
    let alive=true;
    const reload=()=>{void request<Guest[]>('/api/guests').then(g=>{if(alive)setGuests(g);}).catch(e=>{if(alive)setError(errorText(e));});};
    reload();const timer=window.setInterval(reload,20000);
    return()=>{alive=false;window.clearInterval(timer);};
  },[tab,w.guests]);
  async function save(share=false){
    if(busy)return;
    setConfirm(undefined);
    if(invalidPassword){setLook(false);showTab('settings');setError('Choisissez un mot de passe de 6 caractères ou plus.');return;}
    if(draft.moments.some(m=>!m.name.trim())){setLook(false);showTab('blocks');jump('schedule');setError('Chaque étape du programme doit avoir un titre.');return;}
    setWorking(true);setError('');
    try {
      const next=await prepareDraft(draft);
      if(await ctrl.save(next,'Brouillon enregistré')){
        setDraft({...next,settings:{...next.settings,password:undefined}});setChanged(false);setSaved(true);
        if(share)publish();
      }
    }catch(err){setError(errorText(err));}finally{setWorking(false);}
  }
  function share(){
    if(changed || !w.settings.visual){setConfirm('share');return;}
    if(!w.publication.at||w.publication.dirty)publish();else ctrl.share(w.publication.ids.includes(id)?id:'');
  }
  async function restore(){
    const {welcome,dress,transport,lodging,sections}=w.settings;
    if(await ctrl.save({settings:{welcome,dress,transport,lodging,sections}},'Présentation Cadence rétablie'))close();
  }
  return <Layer className="studio-layer" label="Éditeur visuel du mini-site" close={leave}>
    <div className={'visual-studio '+(look?'studio-look':'studio-edit')}>
      <header className="studio-head">
        <button className="studio-close" title="Retour au mini-site" aria-label="Fermer l’éditeur" onClick={leave}><ArrowLeft/></button>
        <strong>Cadence</strong><input className="studio-project" aria-label="Nom du projet" disabled={busy} value={s.project??''} maxLength={100} onChange={e=>settings({project:e.target.value})} placeholder={project}/>
        <div className="studio-devices"><button title="Aperçu bureau" aria-label="Aperçu bureau" aria-pressed={format==='desktop'} onClick={()=>setFormat('desktop')}><Monitor/></button><button title="Aperçu mobile" aria-label="Aperçu mobile" aria-pressed={format==='mobile'} onClick={()=>setFormat('mobile')}><Smartphone/></button></div>
        <small aria-live="polite">{busy?'En cours…':saved?'Enregistré':changed?'Modifié':'Brouillon'}</small>
        <button className="btn secondary studio-save" title="Enregistrer le brouillon" aria-label="Sauvegarder" onClick={()=>save()} disabled={busy}>{busy?<Spinner/>:saved?<Check/>:<Save/>}</button>
        <button className="btn primary studio-share" aria-label="Partager" onClick={share} disabled={busy}><Share2/><span>Partager</span></button>
      </header>
      <div className="studio-modes"><button aria-pressed={!look} onClick={()=>setLook(false)}>Modifier</button><button aria-pressed={look} onClick={()=>{setLook(true);if(tab==='blocks')jump(block);}}>Aperçu</button></div>
      <div className="studio-body" inert={working}>
        <aside>
          <div className="studio-tabs">{Object.entries(tabs).map(([key,{name,icon:Icon}])=><button key={key} aria-label={name} aria-pressed={key===tab} onClick={()=>showTab(key as keyof typeof tabs)}><Icon/>{name}{key==='guests' && <span>{count} réponse{count===1?'':'s'}</span>}</button>)}</div>
          <div className="studio-scroll" ref={panel}>
            {tab==='theme' && <ThemePanel visual={v} update={update}/>}
            {tab==='blocks' && <BlockPanel draft={draft} change={change} update={update} block={block} select={jump} photo={photo}/>}
            {tab==='guests' && <GuestPanel guests={guests} ctrl={ctrl} view={guestId=>{setId(guestId);setLook(true);setPreview(true);}}/>}
            {tab==='settings' && <div className="studio-settings">
              <div><h2>Réglages</h2><p className="studio-help">Les liens restent individuels. Rien n’est publié automatiquement.</p></div>
              <Field label="Nom du projet" value={s.project??''} placeholder={project} max={100} onChange={project=>settings({project})}/>
              <Field label="Adresse du faire-part" value={v.slug} onChange={slug=>update({slug:slugify(slug)})} placeholder="Nom personnalisé du lien" max={64}/>
              {v.slug && <small>/?mariage={v.slug}</small>}
              <button className="text-link" onClick={()=>update({slug:slugify(couple(draft.details))})}>Générer depuis les prénoms</button>
              <div className="studio-password"><Switch label="Protéger par mot de passe" value={!!s.protected} set={protect=>settings({protected:protect,password:''})}/><p className="studio-help">Demandé en plus du lien personnel, avant l’affichage du faire-part.</p>
              {s.protected && <><Field label={w.settings.protected?'Nouveau mot de passe':'Mot de passe'} value={s.password||''} type="password" onChange={password=>settings({password})} max={128} placeholder={w.settings.protected?'Laisser vide pour ne pas le modifier':'6 caractères minimum'}/>{invalidPassword && <p className="form-error">6 caractères minimum</p>}</>}
              </div>
              <div className="studio-help"><LockKeyhole/> Le budget, les coordonnées privées et les consignes des prestataires restent dans Cadence.</div>
              <hr/><button className="text-link" onClick={()=>setConfirm('reset')}>Réinitialiser la personnalisation</button>
              {w.settings.visual && <button className="text-link" onClick={()=>setConfirm('restore')}>Revenir à la présentation Cadence</button>}
            </div>}
          </div>
        </aside>
        <div className="studio-canvas">
          <div className="studio-caption"><div><GuestChoice guests={guests} id={id} onChange={setId}/><span> · {preview?'lecture seule':'cliquez sur un texte pour le modifier'}</span></div><button className="studio-eye" title={preview?'Modifier les textes':'Masquer les outils'} onClick={()=>setPreview(!preview)}>{preview?<Pencil/>:<Eye/>}<span>{preview?'Modifier':'Aperçu'}</span></button></div>
          <div ref={frame} className={'studio-frame '+(format==='mobile'?'studio-phone':'')}>
            {format==='mobile' && <span className="phone-address">/{v.slug||slugify(couple(draft.details))}</span>}
            <AtelierSite key={guest?.id||'all'} format={format} site={site} guest={guest} editing={preview?undefined:{draft,change,photo,block:tab==='blocks'?block:undefined}}/>
          </div>
        </div>
      </div>
      <input className="hidden" type="file" accept="image/jpeg,image/png,image/webp,image/avif" ref={file} onChange={processPhoto}/>
      {error && <div className="studio-error" role="alert">{error}<button onClick={()=>setError('')} aria-label="Fermer le message"><X/></button></div>}
      {confirm==='leave' && <Modal title="Quitter l’éditeur ?" close={()=>setConfirm(undefined)}><p className="dialog-text">Votre brouillon contient des changements non enregistrés.</p><div className="form-actions"><button className="btn secondary" onClick={close}>Abandonner</button><button className="btn primary" onClick={()=>setConfirm(undefined)}>Continuer</button></div></Modal>}
      {confirm==='share' && <Confirmation title="Enregistrer ce faire-part ?" text="Cette présentation remplacera le brouillon du mini-site. Vous devrez ensuite confirmer sa publication pour obtenir les liens personnels." action="Enregistrer" close={()=>setConfirm(undefined)} confirm={()=>save(true)}/>}
      {confirm==='reset' && <Confirmation title="Réinitialiser la personnalisation ?" text="Les blocs ajoutés et les couleurs retrouveront leur état initial. Les données du mariage et le mot de passe sont conservés." action="Réinitialiser" close={()=>setConfirm(undefined)} confirm={()=>{change(startDesign({...draft,settings:{...s,visual:undefined}}));setConfirm(undefined);showTab('theme');}}/>}
      {confirm==='restore' && <Confirmation title="Revenir au modèle Cadence ?" text="Les blocs personnalisés, le thème et le mot de passe seront retirés du brouillon. Vos invités et vos données de mariage enregistrées seront conservés. Le site en ligne ne changera pas sans publication." action="Rétablir" danger close={()=>setConfirm(undefined)} confirm={restore} busy={busy}/>}
    </div>
  </Layer>;
}

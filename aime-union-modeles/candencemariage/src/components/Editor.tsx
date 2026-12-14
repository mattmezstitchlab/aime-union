import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock3, Eye, EyeOff, ImagePlus, LockKeyhole, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { initialDraft } from '../../shared/site.js';
import type { Controls, Details, Draft, Format, Moment, Settings } from '../lib/types';
import { errorText, hour, preparePhoto, sorted } from '../lib/common';
import { Confirmation, Field, Layer, Modal, PrivateNote, Spinner, Toggle } from './UI';
import { LivePreview } from './Previews';
import '../styles/editor.css';

function PhotoField({value,onChange,preparing}:{value:string;onChange:(file:string)=>void;preparing:(v:boolean)=>void}) {
  const fileRef=useRef<HTMLInputElement>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  async function read(file?:File){
    if(!file) return;setBusy(true);preparing(true);setError('');
    try{onChange(await preparePhoto(file));}catch(err){setError(errorText(err));}finally{setBusy(false);preparing(false);if(fileRef.current)fileRef.current.value='';}
  }
  return <div className="field"><div className="flex items-center justify-between"><span className="form-label">Photo de couverture</span>{!value && <small className="missing">À compléter</small>}</div>
    <div className={'photo-field '+(!value?'photo-empty':'')}>{value && <img src={value} alt="Couverture"/>}
      <input ref={fileRef} type="file" className="hidden" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>read(e.target.files?.[0])}/>
      <button className="btn secondary small-btn" type="button" disabled={busy} onClick={()=>fileRef.current?.click()}>{busy?<Spinner/>:<ImagePlus/>}{value?'Changer la photo':'Ajouter une photo'}</button>
      {value && <button aria-label="Supprimer la photo" className="icon-btn" type="button" onClick={()=>onChange('')}><Trash2/></button>}
    </div>{error && <p className="form-error">{error}</p>}
  </div>;
}
function SharedFields({details:d,onChange,preparing,creating,timeField}:{details:Details;onChange:(d:Details)=>void;preparing:(v:boolean)=>void;creating?:boolean;timeField?:ReactNode}) {
  const change=(key:keyof Details)=>(v:string)=>onChange({...d,[key]:v});
  const date=<Field label="Date du mariage" type="date" value={d.date} onChange={change('date')} required={creating} missing={!creating}/>;
  return <>
    {!creating && <PhotoField value={d.cover} onChange={change('cover')} preparing={preparing}/>}
    <div className="field-pair"><Field label="Prénom 1" value={d.first} onChange={change('first')} max={45} required={creating} missing={!creating}/><Field label="Prénom 2" value={d.second} onChange={change('second')} max={45} required={creating} missing={!creating}/></div>
    {timeField?<div className="field-pair">{date}{timeField}</div>:date}
    <Field label="Lieu principal" value={d.venue} onChange={change('venue')} max={120} missing={!creating}/>
    <Field label="Adresse du lieu" value={d.address} onChange={change('address')} max={300} missing={!creating}/>
  </>;
}
type CreationEntry={details:Details;time:string};
type CreationPreview={expanded?:Format;collapse:()=>void;entry?:CreationEntry;setEntry:(v:CreationEntry)=>void};
export function DetailsDialog({ctrl,close,create,preview}:{ctrl:Controls;close:()=>void;create?:(details:Details,time:string)=>Promise<void>;preview?:CreationPreview}) {
  const [local,setLocal]=useState<CreationEntry>({details:create?{first:'',second:'',date:'',venue:'',address:'',cover:''}:ctrl.w.details,time:''});
  const {details,time}=preview?.entry??local;
  const update=preview?.setEntry??setLocal;
  const setDetails=(value:Details)=>update({details:value,time});
  const setTime=(value:string)=>update({details,time:value});
  const [preparing,setPreparing]=useState(false);
  const ceremonyTime=<Field label="Heure de la cérémonie" type="time" value={time} onChange={setTime}/>;
  if(create && preview){
    const example=!time && !Object.values(details).some(v=>v.trim());
    const draft=example?ctrl.w:initialDraft(ctrl.w,details,time,'ceremonie');
    const caption=example?'Exemple de mini-site':'Aperçu en direct';
    return <main className="content site-creation">
      <div className="creation-heading"><h1>Votre mini-site</h1><p>Personnalisez votre invitation de mariage.</p></div>
      <form className="step-stack creation-form" onSubmit={e=>{e.preventDefault();void create(details,time);}}>
        <SharedFields details={details} onChange={setDetails} preparing={setPreparing} creating timeField={ceremonyTime}/>
        <div className="creation-actions">
          <button className="btn primary" disabled={ctrl.busy}>Créer le mien {ctrl.busy?<Spinner/>:<ArrowRight/>}</button>
          <button className="text-link" type="button" onClick={close} disabled={ctrl.busy}>Explorer l’exemple</button>
        </div>
        <p className="creation-privacy"><LockKeyhole/>Votre site reste privé jusqu’à sa publication.</p>
      </form>
      <LivePreview draft={draft} caption={caption}/>
      {preview.expanded && <LivePreview draft={draft} caption={caption} initial={preview.expanded} close={preview.collapse}/>}
    </main>;
  }
  return <Modal title={create?'Créer mon mariage':'Informations du mariage'} close={()=>{if(!ctrl.busy)close();}}>
    <p className="dialog-text mb-5">{create?'Votre nouvel espace privé démarre sans invités ni données d’exemple. Le mariage actuel restera accessible dans le menu des mariés sur cet appareil.':'Ces informations sont reprises dans le brouillon du mini-site. Rien n’est publié automatiquement.'}</p>
    <form className="step-stack" onSubmit={async e=>{e.preventDefault();if(create)return create(details,time);if(await ctrl.save({details},'Mariage mis à jour'))close();}}>
      <SharedFields details={details} onChange={setDetails} preparing={setPreparing} creating={!!create}/>
      {create && ceremonyTime}
      <div className="form-actions"><button type="button" className="btn secondary" disabled={ctrl.busy} onClick={close}>Annuler</button><button className="btn primary" disabled={ctrl.busy || preparing}>{ctrl.busy?<Spinner/>:<Check/>}{create?'Créer mon mariage':'Enregistrer'}</button></div>
    </form>
  </Modal>;
}
export function MomentDialog({mom,details,close,save,remove,busy}:{mom?:Moment;details:Details;close:()=>void;save:(m:Moment)=>void;remove?:()=>void;busy?:boolean}){
  const [m,setM]=useState<Moment>(()=>mom || {id:crypto.randomUUID(),name:'',time:'',kind:'other',atVenue:true,venue:'',address:'',description:'',note:'',visible:true});
  const [del,setDel]=useState(false);
  return <Modal title={mom?'Modifier le moment':'Ajouter un moment'} close={close} wide><form className="step-stack" onSubmit={e=>{e.preventDefault();save(m);}}>
    <Field label="Intitulé" value={m.name} onChange={name=>setM({...m,name})} max={90} required/>
    <div className="field-pair"><Field label="Heure" type="time" value={m.time} onChange={time=>setM({...m,time})} missing/>
      <label className="field">Section<select value={m.kind} onChange={e=>setM({...m,kind:e.target.value as Moment['kind']})}><option value="ceremony">Cérémonie</option><option value="reception">Réception</option><option value="other">Programme uniquement</option></select></label></div>
    <label className="check-label"><input type="checkbox" checked={m.atVenue} onChange={e=>setM({...m,atVenue:e.target.checked})}/>Lieu principal{details.venue && ' · '+details.venue}</label>
    {!m.atVenue && <><Field label="Lieu" value={m.venue} onChange={venue=>setM({...m,venue})} max={120} missing/><Field label="Adresse" value={m.address} onChange={address=>setM({...m,address})} max={300} missing/></>}
    <Field label="Message pour les invités" rows={2} value={m.description} onChange={description=>setM({...m,description})}/>
    <div className="switch-line"><span>Afficher sur le mini-site</span><Toggle value={m.visible} label="Afficher sur le mini-site" onChange={visible=>setM({...m,visible})}/></div>
    <div className="private-field"><LockKeyhole/><Field label="Consignes privées" rows={2} value={m.note} onChange={note=>setM({...m,note})} placeholder="Ces notes ne seront jamais publiées."/></div>
    <div className="form-actions">{remove && <button type="button" className="icon-btn red mr-auto" onClick={()=>setDel(true)} aria-label="Supprimer le moment"><Trash2/></button>}<button className="btn secondary" type="button" onClick={close}>Annuler</button><button className="btn primary" disabled={busy}>{busy && <Spinner/>}Enregistrer</button></div>
  </form>{del && remove && <Confirmation danger title="Supprimer ce moment ?" text="Il sera retiré du jour J et du brouillon du mini-site." action="Supprimer" close={()=>setDel(false)} confirm={remove} busy={busy}/>}</Modal>;
}
function SectionOptions({s,set}:{s:Settings;set:(s:Settings)=>void}){
  const line=(key:keyof Settings['sections'],label:string,info:string)=> <div className="section-option"><div><strong>{label}</strong><p>{info}</p></div><Toggle label={label} value={s.sections[key]} onChange={v=>set({...s,sections:{...s.sections,[key]:v}})}/></div>;
  return <div><h3>Sections visibles</h3><p className="help mt-1 mb-3">Les sections vides sont masquées. Désactiver la cérémonie ou la réception masque aussi les moments associés dans le programme.</p>
    {line('welcome','Mot d’accueil','Votre message aux invités')}
    {line('ceremony','Cérémonie','Horaire, lieu et détails de la cérémonie')}
    {line('reception','Réception','Informations sur la fête')}
    {line('schedule','Programme du jour J','Déroulé simplifié de la journée')}
    {line('practical','Infos pratiques','Dress code, transport et hébergement')}
    {line('music','Propositions musicales','Les suggestions apparaissent dans Invités')}
    <div className="mt-6"><PrivateNote>Chaque invité ne verra que les moments et les informations autorisés sur sa fiche.</PrivateNote></div>
  </div>;
}
export function SiteEditor({ctrl,close,guestId}:{ctrl:Controls;close:()=>void;guestId:string}) {
  const {w}=ctrl;
  const [source]=useState<Draft>({details:w.details,settings:w.settings,moments:w.moments});
  const [draft,setDraft]=useState(source);
  const [preparing,setPreparing]=useState(false);
  const [id,setId]=useState(guestId);const [tab,setTab]=useState<'info'|'visibility'|'day'>('info');
  const [moment,setMoment]=useState<Moment|null|undefined>(undefined);const [discard,setDiscard]=useState(false);
  const [look,setLook]=useState(false);const fields=useRef<HTMLDivElement>(null);
  const {settings:s,moments}=draft;
  const change=(k:'welcome'|'dress'|'transport'|'lodging')=>(v:string)=>setDraft({...draft,settings:{...s,[k]:v}});
  const dirty=draft.details!==source.details || s!==source.settings || moments!==source.moments;
  const missing=Object.values(draft.details).concat(s.welcome,s.dress,s.transport,s.lodging).filter(v=>!v.trim()).length;
  function findMissing(){
    const field=fields.current?.querySelector('.missing')?.closest('.field');
    field?.scrollIntoView({behavior:'smooth',block:'center'});
    field?.querySelector<HTMLElement>('input:not([type=file]),textarea,button')?.focus({preventScroll:true});
  }
  const leave=()=>{if(ctrl.busy)return;if(look){setLook(false);return;}if(dirty)setDiscard(true);else close();};
  function updateMoment(m:Moment){setDraft({...draft,moments:sorted([...moments.filter(x=>x.id!==m.id),m])});setMoment(undefined);}
  function choose(t:typeof tab){setTab(t);fields.current?.scrollTo(0,0);}
  async function commit(e:FormEvent){e.preventDefault();if(await ctrl.save(draft,'Brouillon enregistré'))close();}
  return <Layer label="Modifier le mini-site" close={leave} className="editor-layer"><div className={'editor '+(look?'editor-looking':'')}>
    <form className="editor-panel" onSubmit={commit}>
      <div className="editor-head"><div className="flex items-center justify-between gap-2"><h2>Modifier le mini-site</h2><button type="button" className="icon-btn" onClick={leave} aria-label="Fermer"><X/></button></div>
        <div className="editor-tabs"><button type="button" aria-pressed={tab==='info'} onClick={()=>choose('info')}>Contenu</button><button type="button" aria-pressed={tab==='visibility'} onClick={()=>choose('visibility')}>Sections</button><button type="button" aria-pressed={tab==='day'} onClick={()=>choose('day')}>Moments du jour J</button></div>
      </div>
      <div className="editor-fields" ref={fields}>
        {tab==='info' && <div className="step-stack">
          <div>
            <div className="flex items-center justify-between gap-2"><h3>Votre mariage</h3>
              {missing>0 && <button className="jump-missing" type="button" onClick={findMissing}>{missing} {missing>1?'champs':'champ'} à compléter <ChevronRight/></button>}
            </div>
            <p className="help mt-1">Ces champs sont synchronisés avec votre mariage. Les informations manquantes restent masquées.</p>
          </div>
          <SharedFields details={draft.details} onChange={details=>setDraft({...draft,details})} preparing={setPreparing}/>
          <button className="goto-day" type="button" onClick={()=>choose('day')}><Clock3/> Horaires et lieux des moments <ChevronRight/></button>
          <hr/><Field label="Mot d’accueil" value={s.welcome} onChange={change('welcome')} rows={4} max={2000} missing/>
          <h3 className="mt-1">Infos pratiques</h3>
          <Field label="Dress code" value={s.dress} onChange={change('dress')} rows={2} missing/>
          <Field label="Transport" value={s.transport} onChange={change('transport')} rows={3} missing/>
          <Field label="Hébergement" value={s.lodging} onChange={change('lodging')} rows={3} missing placeholder="Conseils d’hôtels ou de gîtes à proximité"/>
        </div>}
        {tab==='visibility' && <SectionOptions s={s} set={settings=>setDraft({...draft,settings})}/>}
        {tab==='day' && <div><h3>Moments du jour J</h3><p className="help mt-1 mb-4">Choisissez les moments à montrer aux invités concernés. Les horaires et les lieux sont repris du jour J.</p>
          {sorted(moments).map(m=><div key={m.id} className="editor-moment">
            <button type="button" onClick={()=>setMoment(m)}><span>{m.name}</span><small>{[hour(m.time),m.atVenue?draft.details.venue:m.venue].filter(Boolean).join(' · ')}</small>{(!m.time||!(m.atVenue?draft.details.venue:m.venue)) && <small className="missing">À compléter</small>}<Pencil/></button>
            <button className={'icon-btn '+(!m.visible?'muted':'')} type="button" aria-label={(m.visible?'Masquer ':'Afficher ')+m.name} title={m.visible?'Masquer':'Afficher'} onClick={()=>updateMoment({...m,visible:!m.visible})}>{m.visible?<Eye/>:<EyeOff/>}</button>
          </div>)}
          <button className="btn secondary mt-5 w-full" type="button" onClick={()=>setMoment(null)}><Plus/>Ajouter un moment</button>
          <div className="mt-6"><PrivateNote>Les consignes privées, les coordonnées des prestataires, le budget et vos tâches ne sont jamais partagés.</PrivateNote></div>
        </div>}
      </div>
      <div className="editor-save"><p className="help">Les changements restent privés jusqu’à la publication.</p><div className="flex items-center gap-2"><button type="button" className="btn secondary editor-cancel" onClick={leave}>Annuler</button><button type="button" className="btn secondary editor-show" onClick={()=>setLook(true)}><Eye/>Aperçu</button><button className="btn primary flex-1" disabled={ctrl.busy || preparing}>{ctrl.busy?<Spinner/>:<Save/>}Enregistrer</button></div></div>
    </form>
    <div className="editor-preview"><button className="btn secondary editor-back" onClick={()=>setLook(false)}><ArrowLeft/>Retour à l’éditeur</button><LivePreview draft={draft} guests={w.guests} id={id} setId={setId} initial={window.innerWidth<720?'mobile':'desktop'} showProgram={tab==='day'}/></div>
    {moment!==undefined && <MomentDialog details={draft.details} mom={moment||undefined} save={updateMoment} close={()=>setMoment(undefined)} remove={moment?()=>{setDraft({...draft,moments:moments.filter(m=>m.id!==moment.id)});setMoment(undefined);}:undefined}/>}
    {discard && <Confirmation title="Abandonner les modifications ?" text="Vos changements non enregistrés seront perdus." action="Abandonner" danger confirm={close} close={()=>setDiscard(false)}/>}
  </div></Layer>;
}

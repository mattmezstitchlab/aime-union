import { useState, type FormEvent } from 'react';
import { ArrowUpRight, ChevronRight, Download, ExternalLink, Globe, Link2, LockKeyhole, Mail, MessageCircle, Music2, Plus, Search, Share2, Trash2, UsersRound } from 'lucide-react';
import { siteFor } from '../../shared/site.js';
import type { Access, Controls, Guest } from '../lib/types';
import { attendance, dateLabel, exportReplies, hour, initials, invitationUrl, normalize, sorted } from '../lib/common';
import { Confirmation, CopyLink, Field, Modal, PrivateNote, Spinner, Toggle } from './UI';

export function ShareDialog({ctrl,initial,close}:{ctrl:Controls;initial:string;close:()=>void}) {
  const {w}=ctrl;const {ids,at,dirty}=w.publication;
  const published=w.guests.filter(g=>ids.includes(g.id));
  const [id,setId]=useState(ids.includes(initial)?initial:published[0]?.id||'');const [remove,setRemove]=useState(false);
  const selected=published.find(g=>g.id===id);
  const url=invitationUrl(id,w.publication.keys[id],w.publication.slug);
  const message=encodeURIComponent(`Bonjour ${selected?.name},\n\nNous vous invitons à notre mariage ! Voici votre lien personnel, à garder pour vous :\n${url}`);
  const phone=selected?.phone.replace(/[ .()-]/g,'')||'';
  return <Modal title="Partager le mini-site" close={close} icon={<Share2/>}>
    <div className="step-stack">
      <div className="online-note"><Globe/> En ligne depuis le {at && dateLabel(at,false)}</div>
      <p className="dialog-text">Chaque invité dispose d’un lien personnel. Il ne verra que les événements et informations qui le concernent.</p>
      {dirty && <p className="preview-only">Les derniers changements ne sont pas encore publiés. Les liens ouvrent la dernière version en ligne.</p>}
      {published.length>0?<>
        <label className="field">Destinataire<select value={id} onChange={e=>setId(e.target.value)}>{published.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        {selected && <><CopyLink url={url} key={selected.id}/>
          <div className="flex flex-wrap gap-2 empty:hidden">
            {selected.email && !selected.sampleEmail && <a className="btn secondary small-btn" title="Préparer un e-mail" href={`mailto:${encodeURIComponent(selected.email).replace('%40','@')}?subject=Invitation%20%C3%A0%20notre%20mariage&body=${message}`}><Mail/>Par e-mail</a>}
            {!selected.samplePhone && /^\+?\d{6,15}$/.test(phone) && <a className="btn secondary small-btn" title="Préparer un SMS" href={`sms:${phone}?body=${message}`}><MessageCircle/>Par SMS</a>}
          </div>
          <a className="text-link wrap-anywhere" href={url} target="_blank" rel="noreferrer"><ExternalLink/>Ouvrir l’invitation de {selected.name}</a>
          <PrivateNote>Transmettez ce lien uniquement à {selected.name}. {w.publication.protected?'Communiquez le mot de passe séparément.':'Vérifiez le destinataire avant l’envoi.'}</PrivateNote></>}
      </>:<p className="help">Ajoutez vos invités puis publiez les modifications pour obtenir leurs liens personnels.</p>}
      <div className="share-bottom"><button className="text-link" onClick={()=>{close();ctrl.go('guests');}}><UsersRound/>Gérer les invités</button><button className="text-link red" onClick={()=>setRemove(true)}>Dépublier le site</button></div>
    </div>
    {remove && <Confirmation title="Dépublier le mini-site ?" text="Tous les liens seront désactivés jusqu’à la prochaine publication. Le brouillon et les réponses déjà reçues sont conservés." action="Dépublier" danger confirm={async()=>{if(await ctrl.publish(false))close();}} close={()=>setRemove(false)} busy={ctrl.busy}/>}
  </Modal>;
}
export function GuestDialog({initial,ctrl,close,first=false,access=false}:{initial?:Guest;ctrl:Controls;close:()=>void;first?:boolean;access?:boolean}){
  const {w,busy}=ctrl;
  const [g,setG]=useState<Guest>(initial||{id:'',name:'',email:'',phone:'',status:'pending',diet:'',song:'',access:{all:true,moments:[],welcome:true,dress:true,transport:true,lodging:true,music:true}});
  const [del,setDel]=useState(false);const [tab,setTab]=useState<'entry'|'access'>(access?'access':'entry');
  const putAccess=(values:Partial<Access>)=>setG({...g,access:{...g.access,...values}});
  const option=(k:'welcome'|'dress'|'transport'|'lodging'|'music',title:string)=><div className="switch-line"><span>{title}</span><Toggle label={title} value={g.access[k]} onChange={value=>putAccess({[k]:value})}/></div>;
  const live=w.publication.ids.includes(g.id);
  async function submit(e:FormEvent){e.preventDefault();if(!g.name.trim()){setTab('entry');return;}if(await ctrl.changeGuest(initial?'PUT':'POST',g) && !first)close();}
  return <Modal title={first?'Votre premier invité':initial?'Fiche invité':'Ajouter un invité'} close={close} wide>
    {first && <p className="dialog-text mb-5">Ajoutez un invité pour créer son lien personnel. Vous confirmerez ensuite la publication.</p>}
    <form onSubmit={submit}>
      <div className="subtabs"><button type="button" aria-pressed={tab==='entry'} onClick={()=>setTab('entry')}>Coordonnées & réponse</button><button type="button" aria-pressed={tab==='access'} onClick={()=>setTab('access')}>Accès au mini-site</button></div>
      <div className="step-stack" hidden={tab!=='entry'} onInvalidCapture={()=>setTab('entry')}>
        <Field label="Prénom et nom" value={g.name} onChange={name=>setG({...g,name})} required max={100}/>
        <div className="field-pair"><Field label="E-mail" type="email" value={g.email} onChange={email=>setG({...g,email})} max={180}/><Field label="Téléphone" type="tel" value={g.phone} onChange={phone=>setG({...g,phone})} max={60}/></div>
        <label className="field">Présence<select value={g.status} onChange={e=>setG({...g,status:e.target.value as Guest['status']})}><option value="pending">En attente</option><option value="yes">Présent</option><option value="no">Absent</option></select></label>
        <Field label="Besoins alimentaires" rows={2} value={g.diet} onChange={diet=>setG({...g,diet})} max={500}/>
        <Field label="Proposition musicale" value={g.song} onChange={song=>setG({...g,song})} max={200}/>
        {g.extra && <div className="help space-y-1 wrap-anywhere">
          {g.extra.adults!==undefined && <p>Adultes : {g.extra.adults} · Enfants : {g.extra.kids??0}</p>}
          {g.extra.brunch!==undefined && <p>Brunch : {g.extra.brunch?'Oui':'Non'}</p>}
          {g.extra.message && <p>Message : {g.extra.message}</p>}
        </div>}
        {live?<button className="text-link" type="button" onClick={()=>ctrl.share(g.id)}><Link2/>Lien personnel <ArrowUpRight/></button>:<PrivateNote>Les coordonnées restent privées. Le lien personnel sera disponible après la prochaine publication.</PrivateNote>}
      </div>
      {tab==='access' && <div className="access-settings">
        <p className="help mb-5">Seules les informations activées ici et visibles sur le mini-site pourront être consultées par cet invité.</p>
        <h3>Moments du jour J</h3>
        <div className="switch-line"><span>Tous les moments</span><Toggle label="Tous les moments" value={g.access.all} onChange={all=>putAccess({all,moments:all?[]:w.moments.map(m=>m.id)})}/></div>
        {!g.access.all && <div className="moment-choices">{sorted(w.moments).map(m=><label className="check-label" key={m.id}><input type="checkbox" checked={g.access.moments.includes(m.id)} onChange={e=>putAccess({moments:e.target.checked?[...g.access.moments,m.id]:g.access.moments.filter(id=>id!==m.id)})}/>{hour(m.time)} {m.name}{!m.visible && ' (masqué)'}</label>)}</div>}
        <h3 className="mt-5">Informations accessibles</h3>
        {option('welcome','Mot d’accueil')}{option('dress','Dress code')}{option('transport','Transport')}{option('lodging','Hébergement')}{option('music','Propositions musicales')}
        {w.publication.at && <p className="help mt-3">Les restrictions s’appliquent immédiatement. Pour ouvrir de nouveaux accès, publiez les modifications.</p>}
      </div>}
      <div className="form-actions mt-6">{initial && <button type="button" aria-label="Supprimer l’invité" className="icon-btn red mr-auto" onClick={()=>setDel(true)}><Trash2/></button>}<button type="button" className="btn secondary" onClick={close}>Annuler</button><button className="btn primary" disabled={busy}>{busy && <Spinner/>}{initial?'Enregistrer':'Ajouter'}</button></div>
    </form>
    {del && <Confirmation danger title="Supprimer cet invité ?" text="Son lien cessera de fonctionner et sa réponse sera supprimée." action="Supprimer" close={()=>setDel(false)} busy={busy} confirm={async()=>{if(await ctrl.changeGuest('DELETE',g))close();}}/>}
  </Modal>;
}
export function Guests({ctrl}:{ctrl:Controls}){
  const {w}=ctrl;const {guests}=w;
  const [current,setCurrent]=useState<Guest|null|undefined>(undefined);
  const [access,setAccess]=useState(false);
  const [filter,setFilter]=useState('');const [search,setSearch]=useState('');
  const shown=guests.filter(g=>(!filter || g.status===filter || (filter==='diet' && g.diet) || (filter==='songs' && g.song)) && normalize(g.name+' '+g.email).includes(normalize(search)));
  const {total,pending}=attendance(guests);
  const replies=shown.filter(g=>g.status!=='pending');
  const events=siteFor(w).events;
  function accessLabel(g:Guest){
    if(g.access.all)return 'Tous les moments';
    const count=events.filter(m=>g.access.moments.includes(m.id)).length;
    return count ? `${count} moment${count>1?'s':''}` : 'Aucun moment';
  }
  return <main className="content planner">
    <div className="page-title photo-title guests"><div><h1>Invités</h1><p>{guests.length} invitation{guests.length>1?'s':''} · {total} présent{total>1?'s':''} · {pending} en attente</p></div><button className="btn primary" onClick={()=>setCurrent(null)}><Plus/>Ajouter un invité</button></div>
    <section className="panel people-panel">
      <div className="list-tools"><div className="searchbox mr-auto"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un invité"/></div><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filtrer les invités"><option value="">Tous les invités</option><option value="pending">En attente</option><option value="yes">Présents</option><option value="no">Absents</option><option value="diet">Besoins alimentaires</option><option value="songs">Propositions musicales</option></select>
        <button className="btn secondary" aria-label="Exporter les réponses" disabled={!replies.length} title="Exporter les réponses affichées au format CSV" onClick={()=>exportReplies(replies)}><Download/><span className="hidden sm:inline">Exporter les réponses</span><span className="sm:hidden">CSV</span></button>
      </div>
      <div className="person-row table-head"><span>Invité</span><span>Présence</span><span>Besoins alimentaires</span><span>Musique</span><span>Accès</span></div>
      {shown.map(g=><div className="person-row" key={g.id}>
        <button className="person-name" onClick={()=>setCurrent(g)}><span className="avatar-letters">{initials(g.name)}</span><span>{g.name}<small>{accessLabel(g)}</small></span></button>
        <div><span className={'tag '+g.status}>{g.status==='yes'?'Présent':g.status==='no'?'Absent':'En attente'}</span></div>
        <p className={'guest-cell '+(!g.diet?'empty-cell':'')}>{g.diet||'—'}</p><p className={'guest-cell '+(!g.song?'empty-cell':'')}>{g.song && <Music2/>}{g.song||'—'}</p>
        <div className="row-buttons">{w.publication.ids.includes(g.id)?<button className="icon-btn" aria-label={'Partager le lien de '+g.name} title="Lien personnel" onClick={()=>ctrl.share(g.id)}><Link2/></button>:<button className="icon-btn muted" title="Détails de l’accès" aria-label={'Accès de '+g.name} onClick={()=>{setAccess(true);setCurrent(g);}}><LockKeyhole/></button>}<button className="icon-btn" aria-label={'Modifier '+g.name} onClick={()=>setCurrent(g)}><ChevronRight/></button></div>
      </div>)}
      {!shown.length && <p className="empty">Aucun invité à afficher.</p>}
    </section>
    <p className="help mt-5">Retrouvez ici les réponses et les besoins alimentaires transmis depuis chaque invitation personnelle.</p>
    {current!==undefined && <GuestDialog ctrl={ctrl} initial={current||undefined} access={access} close={()=>{setCurrent(undefined);setAccess(false);}}/>}
  </main>;
}

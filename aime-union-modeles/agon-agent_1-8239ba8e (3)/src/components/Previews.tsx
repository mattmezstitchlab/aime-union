import { useRef, useState } from 'react';
import { Check, ChevronDown, Eye, Maximize2, Monitor, Search, Smartphone, X } from 'lucide-react';
import type { Controls, Draft, Format, Guest, SiteData } from '../lib/types';
import { normalize } from '../lib/common';
import { siteFor } from '../../shared/site.js';
import { GuestSite } from './Site';
import { Layer } from './UI';
import { useOutside } from '../lib/useOutside';
import '../styles/preview.css';

export function FormatChoice({value,onChange}:{value:Format;onChange:(v:Format)=>void}){
  return <div className="formats" role="group" aria-label="Format de l’aperçu"><button aria-label="Ordinateur" aria-pressed={value==='desktop'} onClick={()=>onChange('desktop')}><Monitor/><span>Ordinateur</span></button><button aria-label="Mobile" aria-pressed={value==='mobile'} onClick={()=>onChange('mobile')}><Smartphone/><span>Mobile</span></button></div>;
}
export function GuestChoice({guests,id,onChange,expand}:{guests:Guest[];id:string;onChange:(v:string)=>void;expand?:()=>void}) {
  const [open,setOpen]=useState(false);const [filter,setFilter]=useState('');const ref=useRef<HTMLDivElement>(null);
  useOutside(ref,()=>setOpen(false),open);
  const guest=guests.find(g=>g.id===id);const list=guests.filter(g=>normalize(g.name).includes(normalize(filter)));
  function choose(v:string){onChange(v);setOpen(false);setFilter('');}
  return <div className="guest-choice" ref={ref}>
    <button className={'view-trigger '+(guest?'specific':'')} aria-label={guest?.name||'Aperçu invité'} aria-expanded={open} onClick={()=>{setOpen(!open);setFilter('');}}><Eye/><span>{guest?.name||'Aperçu invité'}</span><span className="short-view">{guest?.name.split(' ')[0]||'Aperçu'}</span><ChevronDown className="chev"/></button>
    {open && <div className="popup guest-popup">
      <p className="menu-overline">Voir le site en tant que</p>
      <div className="searchbox"><Search/><input autoFocus placeholder="Rechercher un invité" value={filter} onChange={e=>setFilter(e.target.value)}/></div>
      <div className="guest-options">
        {!filter && <button onClick={()=>choose('')}>Aperçu complet{!guest && <Check/>}</button>}
        {list.map(g=><button key={g.id} onClick={()=>choose(g.id)}>{g.name}{guest===g && <Check/>}</button>)}
        {!list.length && <p className="help px-3 py-2">Aucun invité trouvé.</p>}
      </div>
      {expand && <><hr/><button onClick={()=>{setOpen(false);expand();}}><Maximize2/>Aperçu plein écran</button></>}
    </div>}
  </div>;
}
interface FrameProps {site:SiteData;guest?:Guest;format:Format;expand:()=>void}
function Device({site,guest,format,expand}:FrameProps){
  const mobile=format==='mobile';
  const siteEl=<GuestSite key={guest?.id||'all'} site={site} format={format} guest={guest}/>;
  return <div className={'device-wrap '+(mobile?'device-phone':'device-monitor')}>
    <button className="device-caption" onClick={expand} title="Agrandir l’aperçu" aria-label={'Agrandir l’aperçu '+(mobile?'mobile':'ordinateur')}>{mobile?<Smartphone/>:<Monitor/>}{mobile?'Mobile':'Ordinateur'}<Maximize2 className="enlarge"/></button>
    {mobile?<div className="phone-shell">
      <i className="phone-volume"/><div className="phone-screen"><div className="safe-area"><span/></div><div className="phone-window">{siteEl}</div></div>
    </div>:<div className="computer-shell">
      <div className="monitor-neck"/><div className="monitor-base"/>
      <div className="monitor-panel"><div className="monitor-bezel"><i className="webcam"/><div className="monitor-window">{siteEl}</div></div><div className="monitor-chin"><span/></div></div>
    </div>}
  </div>;
}
export function DevicePair({site,guest,expand}:{site:SiteData;guest?:Guest;expand:(f:Format)=>void}){
  const [format,setFormat]=useState<Format>(window.innerWidth<650?'mobile':'desktop');
  return <div className="device-area">
    <div className="compact-choices"><FormatChoice value={format} onChange={setFormat}/><button className="icon-btn" onClick={()=>expand(format)} aria-label="Agrandir l’aperçu"><Maximize2/></button></div>
    <div className={'device-pair selected-'+format}>
      <Device site={site} guest={guest} format="desktop" expand={()=>expand('desktop')}/>
      <Device site={site} guest={guest} format="mobile" expand={()=>expand('mobile')}/>
    </div>
  </div>;
}
export function LivePreview({draft,guests,id,setId,initial='desktop',close,showProgram}:{draft:Draft;guests:Controls['w']['guests'];id:string;setId:(id:string)=>void;initial?:Format;close?:()=>void;showProgram?:boolean}){
  const [format,setFormat]=useState<Format>(initial);const guest=guests.find(g=>g.id===id);
  const site=siteFor(draft,guest?.access);
  const inner=<div className={'live-preview '+(close?'expanded-preview':'')}>
    <div className="preview-toolbar">
      <GuestChoice guests={guests} id={id} onChange={setId}/>
      <FormatChoice value={format} onChange={setFormat}/>
      {close && <button className="icon-btn" aria-label="Fermer l’aperçu" onClick={close}><X/></button>}
    </div>
    <div className={'live-frame preview-'+format}><GuestSite key={guest?.id||'all'} site={site} guest={guest} format={format} showProgram={showProgram}/></div>
  </div>;
  return close?<Layer label="Aperçu du mini-site" className="expanded-layer" close={close}>{inner}</Layer>:inner;
}

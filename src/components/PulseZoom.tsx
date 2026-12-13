import {useState} from 'react';
import {Link} from 'react-router-dom';
import {PROFESSIONS} from '../lib/professionRegistry';
import {relevantWorkshopTools} from '../lib/workshopRegistry';
import {resolvePortal} from '../lib/toolPortal';
import ToolPortalLink from './ToolPortalLink';
import {PulseScale} from './PulseScale';
export default function PulseZoom({universe,profession,onClose}:{universe:string;profession?:string;onClose:()=>void}){
 const métiers=PROFESSIONS.filter(p=>p.universe===universe);
 const [selected,setSelected]=useState(profession||'');
 const [toolIndex,setToolIndex]=useState(0);
 const p=métiers.find(x=>x.id===selected);
 const tools=relevantWorkshopTools(universe,p);
 const tool=tools[Math.min(toolIndex,tools.length-1)];
 const i=métiers.findIndex(x=>x.id===selected);
 function path(t:typeof tools[number]){const params=new URLSearchParams();if(p)params.set('profession',p.id);return resolvePortal(t.path)&&params.size?t.path+'?'+params.toString():t.path}
 return <section aria-label="PULSE ZOOM" className="mt-4 border-t border-white/30 pt-3 space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold tracking-widest">PULSE ZOOM</p><button type="button" onClick={onClose} className="min-h-11 px-2 text-xs underline">Fermer le zoom</button></div>{métiers.length>0?<><label className="block text-xs">Métiers de cet univers<select value={selected} onChange={e=>{setSelected(e.target.value);setToolIndex(0)}} className="mt-1 block w-full max-w-sm rounded border border-white/40 bg-ink p-2 text-white"><option value="">Tous les métiers de cet univers</option>{métiers.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label>{p&&<><PulseScale bare minimal precision labels={métiers.map(x=>x.label)} index={i} onChange={n=>{setSelected(métiers[n].id);setToolIndex(0)}} label="Zoom métier"/><Link to={'/metiers/'+p.id} className="text-sm font-bold underline">Découvrir {p.label}</Link></>}</>:<p className="text-xs">Aucun métier spécifique déclaré pour cet univers. Les instruments de l’univers restent accessibles.</p>}<p className="text-xs font-bold">Instruments {p?'du métier':'de l’univers'}</p><PulseScale bare minimal precision labels={tools.map(t=>t.label)} index={Math.min(toolIndex,tools.length-1)} onChange={setToolIndex} label="Zoom instrument"/>{tool&&<div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold">{tool.label}</p><p className="text-xs text-white/80">{tool.description}</p></div><ToolPortalLink to={path(tool)} className="inline-flex min-h-11 items-center bg-white px-4 text-xs font-bold text-ink">Ouvrir l’instrument</ToolPortalLink></div>}</section>
}

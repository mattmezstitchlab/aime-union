import {useState} from 'react';
import {Link} from 'react-router-dom';
import type {SpacesPayload} from '../contexts/SpacesContext';
import type {PortalRequest} from '../lib/toolPortal';
import {PROFESSIONS} from '../lib/professionRegistry';
import ProfessionDetails from './ProfessionDetails';
import CapsuleAgenda from './CapsuleAgenda';
export default function NorthPortal({request,snapshot,state,authenticated,refresh,close}:{request:PortalRequest;snapshot:SpacesPayload|null;state:string;authenticated:boolean;refresh:()=>Promise<void>;close:()=>void}){
 const [chosen,setChosen]=useState(request.space||'');
 const profession=PROFESSIONS.find(p=>p.id===request.profession);
 const validField=profession?.fields.find(k=>k===request.field);
 const owned=snapshot?.workspaces||[];
 const matching=owned.filter(s=>(!request.profession||(s.branding?.profession as {id?:string}|undefined)?.id===request.profession)&&(!request.space||String(s.id)===request.space));
 const selected=matching.find(s=>String(s.id)===chosen)||(matching.length===1?matching[0]:undefined);
 if(!authenticated)return <section className="mt-4"><p className="text-sm">Connectez-vous pour utiliser cet outil avec vos données personnelles.</p><Link className="mt-3 inline-block rounded-full bg-ink px-4 py-3 text-sm text-white" to={'/connexion?next='+encodeURIComponent(request.path)}>Connexion</Link></section>;
 if(state!=='ready'||!snapshot)return <p role="status" className="mt-4 text-sm">{state==='error'?'Données indisponibles.':'Chargement…'}</p>;
 if(request.kind==='agenda')return <CapsuleAgenda authenticated state={state} snapshot={snapshot} onClose={close}/>;
 const pubs=(snapshot.publications||[]).filter(p=>matching.some(s=>s.id===p.workspace_id)&&(!chosen||String(p.workspace_id)===chosen)&&p.visibility==='private'&&p.kind===(request.kind==='offers'?'booking-offer':'shop-resource'));
 return <section className="mt-4 space-y-3">{request.kind==='field'?<><h3 className="text-lg font-bold">{validField||'Information métier'}</h3>{!validField?<p>Champ indisponible.</p>:!matching.length?<p className="text-sm">Créez un espace correspondant à ce métier pour renseigner cette information.</p>:<>{matching.length>1&&<label className="block text-sm">Choisir un espace<select className="mt-1 block w-full border border-line p-2" value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">Sélectionner</option>{matching.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>}{selected&&<ProfessionDetails key={selected.id} space={selected} refresh={refresh} requestedField={validField}/>}</>}</>:request.kind==='spaces'?<>{matching.map(s=><div key={s.id} className="border-b border-line py-3"><p className="font-bold">{s.title}</p><Link to={'/espaces?space='+s.id} className="text-xs underline">Ouvrir cet espace</Link></div>)}{!matching.length&&<p>Aucun espace enregistré.</p>}</>:<><label className="block text-sm">Espace<select className="mt-1 block w-full border border-line p-2" value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">Tous les espaces correspondants</option>{matching.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>{pubs.map(p=><div key={p.id} className="border-b border-line py-3"><p className="font-bold">{p.title}</p><p className="text-xs text-muted">{matching.find(s=>s.id===p.workspace_id)?.title}</p></div>)}{!pubs.length&&<p className="text-sm">Aucun élément enregistré.</p>}<p className="text-xs text-muted">Consultation rapide. La création et la modification restent dans l’instrument complet.</p></>}<Link to={request.path} className="inline-block text-sm font-bold underline">Ouvrir l’instrument complet</Link></section>
}

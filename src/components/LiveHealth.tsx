import {useState} from 'react';
import {useSpaces} from '../contexts/SpacesContext';
import {inspectLiveHealth} from '../lib/liveHealth';
import {Button} from './ui';
export default function LiveHealth({spaceId,onMoment}:{spaceId:number|null;onMoment:(id:number)=>void}){
 const {data,syncedAt,refresh,error}=useSpaces();const [busy,setBusy]=useState(false);
 const report=data&&spaceId!==null?inspectLiveHealth(data,spaceId):null;
 if(!report)return <section className="p-5"><h2 className="text-xl font-bold">SYSTEM HEALTH</h2><p className="mt-2 text-sm text-muted">Sélectionnez un espace dont vous êtes propriétaire.</p></section>;
 return <section aria-label="SYSTEM HEALTH" className="min-w-0 space-y-5 p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="index-tag">UNION · Cohérence des données</p><h2 className="mt-2 text-2xl font-bold">{report.space.title}</h2></div><Button variant="outline" loading={busy} onClick={async()=>{setBusy(true);try{await refresh()}finally{setBusy(false)}}}>Actualiser</Button></div>
 <p className="text-sm text-muted">Analyse locale du dernier instantané chargé. Ni audit de sécurité serveur ni certification de disponibilité. {syncedAt?'Chargé à '+new Date(syncedAt).toLocaleTimeString('fr-FR')+'.':''}</p>
 {(!report.readable||error)&&<p role="alert" className="text-sm font-semibold">Agenda incomplet ou indisponible : les contrôles de références ne sont pas concluants.</p>}
 <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{[['Moments',report.moments],['Missions',report.team],['Morceaux',report.music],['Zones',report.rooms]].map(([label,n])=><div key={label} className="py-2"><p className="text-sm text-muted">{label}</p><p className="text-3xl font-bold tabular-nums">{n}</p></div>)}</div>
 <h3 className="text-lg font-bold">{report.issues.length} point(s) à vérifier</h3>
 {!report.issues.length&&<p className="text-sm">{report.readable?'Aucun écart détecté par les contrôles disponibles.':'Résultat incomplet.'}</p>}
 <div className="divide-y divide-line">{report.issues.map((v,i)=><div key={i} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="font-semibold">{v.label}</p><p className="break-words text-sm text-muted">{v.detail}</p></div>{v.momentId!==undefined&&<Button size="sm" variant="outline" onClick={()=>onMoment(v.momentId!)}>Voir le moment</Button>}</div>)}</div>
 <p className="text-xs text-muted">Aucune correction automatique. Les références indisponibles peuvent correspondre à un moment supprimé, déplacé ou non chargé.</p></section>
}

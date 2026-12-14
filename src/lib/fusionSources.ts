import type {SpacesPayload} from '../contexts/SpacesContext';
export function fusionOffers(snapshot:SpacesPayload|null,spaceIds:readonly number[]){
 if(!snapshot)return [];
 return snapshot.publications.flatMap(p=>{
 if(!spaceIds.includes(p.workspace_id)||!snapshot.workspaces.some(s=>s.id===p.workspace_id)||p.kind!=='booking-offer'||p.visibility!=='private'||p.content.version!==1)return [];
 const o=p.content.offer as {title?:unknown;duration?:unknown;pricing?:unknown;priceCents?:unknown}|undefined;
 if(!o||typeof o.title!=='string'||typeof o.duration!=='number'||!Number.isInteger(o.duration)||o.duration<15||o.duration>720||o.duration%15!==0||!['fixed','free','quote'].includes(String(o.pricing)))return [];
 const fee=o.pricing==='free'?'0':o.pricing==='fixed'&&typeof o.priceCents==='number'&&Number.isSafeInteger(o.priceCents)&&o.priceCents>=0?String(o.priceCents/100):'';
 return [{id:p.id,workspaceId:p.workspace_id,title:o.title,fee,hours:String(o.duration/60),pricing:String(o.pricing)}];
 });
}
export function fusionAgenda(snapshot:SpacesPayload|null,spaceIds:readonly number[],personal:boolean){
 if(!snapshot||snapshot.agendaError)return [];
 return (snapshot.agenda||[]).flatMap(a=>{
 if(a.visibility!=='private'||(a.workspace_id==null?!personal:!spaceIds.includes(a.workspace_id)||!snapshot.workspaces.some(s=>s.id===a.workspace_id))||!a.starts_at||!a.ends_at)return [];
 const hours=(Date.parse(a.ends_at)-Date.parse(a.starts_at))/3600000;
 return Number.isFinite(hours)&&hours>0?[{id:a.id,title:a.title,hours:String(hours),startsAt:a.starts_at,workspaceId:a.workspace_id}]:[];
 });
}

import type {SpacesPayload} from '../contexts/SpacesContext';
export type HealthIssue={kind:string;label:string;detail:string;momentId?:number;publicationId?:number};
export function inspectLiveHealth(data:SpacesPayload,spaceId:number){
 const space=data.workspaces.find(w=>w.id===spaceId);if(!space)return null;
 const moments=(data.agenda||[]).filter(r=>r.workspace_id===spaceId&&r.visibility==='private');
 const publications=data.publications.filter(p=>p.workspace_id===spaceId&&p.visibility==='private'&&['live-team','live-music','live-room'].includes(p.kind));
 const issues:HealthIssue[]=[];const byId=new Map(moments.map(m=>[m.id,m]));const readable=Array.isArray(data.agenda)&&!data.agendaError;
 const add=(kind:string,label:string,detail:string,momentId?:number,publicationId?:number)=>issues.push({kind,label,detail,momentId,publicationId});
 const music=new Map<number,{seconds:number;unknown:number;orders:Set<number>}>();
 for(const m of moments){const a=m.starts_at?Date.parse(m.starts_at):NaN,b=m.ends_at?Date.parse(m.ends_at):NaN;
 if(!Number.isFinite(a)||!Number.isFinite(b))add('time','Créneau incomplet',m.title,m.id);
 else if(b<=a)add('time','Fin non postérieure au début',m.title,m.id);}
 for(const p of publications){
 const e=p.content.entry as Record<string,unknown>|undefined;
 if(!e||typeof e!=='object'||!Number.isSafeInteger(p.content.revision)||Number(p.content.revision)<1){add('data','Enregistrement invalide',p.title,undefined,p.id);continue;}
 if(p.kind==='live-room'){
 if(!Array.isArray(e.agenda_ids)){add('data','Associations de zone invalides',p.title,undefined,p.id);continue;}
 if(readable)for(const id of e.agenda_ids)if(!byId.has(id))add('link','Moment de zone indisponible',p.title,undefined,p.id);
 }else{
 const id=Number(p.content.agenda_id);
 if(readable&&!byId.has(id)){add('link','Moment associé indisponible',p.title,undefined,p.id);continue;}
 if(p.kind==='live-music'){
 const v=music.get(id)||{seconds:0,unknown:0,orders:new Set<number>()};
 if(typeof e.seconds==='number'&&Number.isSafeInteger(e.seconds)&&e.seconds>0)v.seconds+=e.seconds;else v.unknown++;
 if(typeof e.order==='number'){if(v.orders.has(e.order))add('music','Ordre musical en double',p.title,id,p.id);v.orders.add(e.order);}
 music.set(id,v);
 }
 }
 }
 for(const [id,v] of music){const m=byId.get(id);if(!m)continue;const a=m.starts_at?Date.parse(m.starts_at):NaN,b=m.ends_at?Date.parse(m.ends_at):NaN;
 if(v.unknown)add('music','Durées musicales inconnues',m.title+' · '+v.unknown,id);
 if(Number.isFinite(a)&&Number.isFinite(b)&&b>a&&v.seconds>(b-a)/1000)add('music','Programme musical trop long',m.title+' · '+Math.ceil((v.seconds-(b-a)/1000)/60)+' min de dépassement',id);
 }
 return {space,moments:moments.length,team:publications.filter(p=>p.kind==='live-team').length,music:publications.filter(p=>p.kind==='live-music').length,rooms:publications.filter(p=>p.kind==='live-room').length,readable,issues};
}

// Candidate times only: never a reservation, never a remote calendar lookup.
export type BusyInterval={starts_at:string|null;ends_at:string|null};
export function proposedMeeting(start:string,end:string,agenda:readonly BusyInterval[],now=Date.now()){
 const from=Date.parse(start),to=Date.parse(end);
 if(!Number.isFinite(from)||!Number.isFinite(to)||from<=now||to<=from||to-from>8*3600000)throw Error('Choisissez un créneau futur de 8 heures maximum.');
 let uncertain=false;
 for(const row of agenda){
  const a=Date.parse(row.starts_at||''),b=Date.parse(row.ends_at||'');
  if(!Number.isFinite(a)){uncertain=true;continue}
  if(!Number.isFinite(b)||b<=a){if(a<to&&a+86400000>from)uncertain=true;continue}
  if(a<to&&b>from)return 'busy' as const;
 }
 return uncertain?'uncertain' as const:'clear' as const;
}

export type MeetingPacket={version:1;type:'union-meeting';target:string;id:string;start:string;end:string;topics:string[];note:string};
const slugOk=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,159}$/.test(v);
const isoOk=(v:unknown):v is string=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
export function readMeetingPacket(text:string,target:string,now=Date.now()):MeetingPacket{
 if(text.length>12000)throw Error('Proposition trop volumineuse.');
 let p;try{p=JSON.parse(text)}catch{throw Error('Format de proposition invalide.')}
 if(!p||p.version!==1||p.type!=='union-meeting'||!slugOk(target)||p.target!==target||typeof p.id!=='string'||! /^[a-f0-9-]{36}$/i.test(p.id)||!isoOk(p.start)||!isoOk(p.end)||!Array.isArray(p.topics)||p.topics.length>24||p.topics.some((v:unknown)=>typeof v!=='string'||!v.trim()||v.length>80)||typeof p.note!=='string'||p.note.length>700)throw Error('Proposition invalide ou destinée à un autre espace.');
 proposedMeeting(p.start,p.end,[],now);
 return {version:1,type:'union-meeting',target:p.target,id:p.id,start:p.start,end:p.end,topics:p.topics,note:p.note};
}
export function meetingReply(p:MeetingPacket,decision:'accept'|'decline'|'counter',agenda:readonly BusyInterval[],alternative?:{start:string;end:string},now=Date.now()){
 if(!['accept','decline','counter'].includes(decision))throw Error('Réponse invalide.');
 const slot=decision==='counter'?alternative:{start:p.start,end:p.end};
 if(decision!=='decline'&&(!slot||proposedMeeting(slot.start,slot.end,agenda,now)!=='clear'))throw Error('Créneau indisponible ou incertain dans votre agenda.');
 return {version:1,type:'union-meeting-reply',proposalId:p.id,decision,...(decision==='decline'?{}:{start:slot!.start,end:slot!.end})};
}

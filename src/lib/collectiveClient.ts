// Shared typed client contract. Transport injected; no network or activation by default.
export type CollectiveStatus='requested'|'confirmed'|'cancelled';
export type CollectiveEntry={source:'manual'|'collective';source_id:number;title:string;starts_at:string|null;ends_at:string|null};
export type CollectiveRequest={workspace_id:number;key:string;title:string;start:string;end:string;providers:[number,number]};
export type CollectiveTransport=(body:Record<string,unknown>)=>Promise<unknown>;
const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
const record=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Réponse serveur invalide.');return v as Record<string,unknown>};
function id(v:unknown){const n=record(v).id;if(!positive(n))throw Error('Identifiant serveur invalide.');return n}
function status(v:unknown):CollectiveStatus{const s=record(v).status;if(s!=='requested'&&s!=='confirmed'&&s!=='cancelled')throw Error('État serveur invalide.');return s}
export function collectiveClient(transport:CollectiveTransport){
 return {
  async invite(workspace_id:number,email:string){const result=record(await transport({action:'invite',workspace_id,email}));if(typeof result.token!=='string'||!/^[a-f0-9]{64}$/.test(result.token))throw Error('Invitation invalide.');return {id:id(result),token:result.token}},
  async acceptInvite(token:string){return id(await transport({action:'accept-invite',token}))},
  async request(input:CollectiveRequest){const {workspace_id,key,title,start,end,providers}=input;return id(await transport({action:'request',workspace_id,key,title,start,end,providers}))},
  async accept(id:number,offer_id:number){return status(await transport({action:'accept',id,offer_id}))},
  async cancel(id:number,version:number){return status(await transport({action:'cancel',id,version}))},
  async agenda():Promise<CollectiveEntry[]>{const result=record(await transport({action:'agenda'}));if(!Array.isArray(result.entries))throw Error('Agenda serveur invalide.');return result.entries.map((entry:unknown)=>{const e=record(entry);const source=e.source;const source_id=typeof e.source_id==='string'&&/^\d+$/.test(e.source_id)?Number(e.source_id):e.source_id;const validDate=(v:unknown):v is string|null=>v===null||(typeof v==='string'&&Number.isFinite(Date.parse(v)));if((source!=='manual'&&source!=='collective')||!positive(source_id)||typeof e.title!=='string'||!validDate(e.starts_at)||!validDate(e.ends_at))throw Error('Entrée serveur invalide.');return {source,source_id,title:e.title,starts_at:e.starts_at,ends_at:e.ends_at}})}
 }
}

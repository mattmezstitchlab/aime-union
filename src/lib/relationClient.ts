// Injected transport: production API stays closed until a reviewed SQL pilot is installed.
export type SharedFields={title:string;update:string;due:string|null};
export type SharedRelation=SharedFields&{id:number;version:number;status:'pending'|'accepted'|'revoked';role:'owner'|'recipient';acknowledged:boolean};
export type RelationTransport=(body:Record<string,unknown>)=>Promise<unknown>;
const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
const record=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Réponse invalide.');return v as Record<string,unknown>};
const number=(v:unknown,k:string)=>{const n=record(v)[k];if(!positive(n))throw Error('Identifiant ou version invalide.');return n};
function ok(v:unknown){if(record(v).ok!==true)throw Error('Commande non confirmée.');}
export function relationClient(transport:RelationTransport){
 return {
  async list():Promise<SharedRelation[]>{const result=record(await transport({action:'relation-list'}));if(!Array.isArray(result.items))throw Error('Relations invalides.');return result.items.map((v:unknown)=>{const x=record(v);if(!positive(x.id)||!positive(x.version)||typeof x.title!=='string'||typeof x.update!=='string'||!(x.due===null||(typeof x.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.due)&&Number.isFinite(Date.parse(x.due))&&new Date(x.due).toISOString().slice(0,10)===x.due))||(x.status!=='pending'&&x.status!=='accepted'&&x.status!=='revoked')||(x.role!=='owner'&&x.role!=='recipient')||typeof x.acknowledged!=='boolean'||(x.role==='recipient'&&x.status!=='accepted'))throw Error('Relation invalide.');return {id:x.id,version:x.version,title:x.title,update:x.update,due:x.due,status:x.status,role:x.role,acknowledged:x.acknowledged}})},
  async issue(input:SharedFields&{workspace_id:number;intake_id:number;email:string}){const {workspace_id,intake_id,email,title,update,due}=input;const r=record(await transport({action:'relation-issue',workspace_id,intake_id,email,title,update,due}));if(typeof r.token!=='string'||!/^[a-f0-9]{64}$/.test(r.token))throw Error('Invitation invalide.');return {id:number(r,'id'),token:r.token}},
  async accept(token:string){return number(await transport({action:'relation-accept',token}),'id')},
  async update(input:SharedFields&{id:number;version:number}){const {id,version,title,update,due}=input;return number(await transport({action:'relation-update',id,version,title,update,due}),'version')},
  async ack(id:number,version:number){ok(await transport({action:'relation-ack',id,version}))},
  async revoke(id:number){ok(await transport({action:'relation-revoke',id,confirmed:true}))}
 }
}

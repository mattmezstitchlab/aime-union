import type {CollectiveCommitment} from './collectiveClient';
export type CommitmentView='action'|'pending'|'confirmed'|'history';
export const commitmentViews=[{id:'action',label:'À traiter'},{id:'pending',label:'En cours'},{id:'confirmed',label:'Confirmés'},{id:'history',label:'Historique'}] as const;
export function commitmentView(item:CollectiveCommitment,now:number):CommitmentView{
 if(item.status==='cancelled'||Date.parse(item.ends_at)<=now)return 'history';
 if(item.status==='confirmed')return 'confirmed';
 if(item.role==='provider'&&item.can_accept&&!item.my_accepted&&Date.parse(item.starts_at)>now)return 'action';
 return 'pending';
}
export function groupCommitments(items:readonly CollectiveCommitment[],now:number){
 const result:Record<CommitmentView,CollectiveCommitment[]>={action:[],pending:[],confirmed:[],history:[]};
 for(const item of items)result[commitmentView(item,now)].push(item);
 for(const key of commitmentViews.map(x=>x.id))result[key].sort((a,b)=>(key==='history'?-1:1)*(Date.parse(a.starts_at)-Date.parse(b.starts_at))||a.id-b.id);
 return result;
}
export function commitmentLabel(item:CollectiveCommitment,now:number){
 if(item.status==='cancelled')return 'Annulé';
 if(item.status==='confirmed')return Date.parse(item.ends_at)<=now?'Créneau passé · confirmation conservée':'Confirmé';
 if(Date.parse(item.starts_at)<=now)return 'Créneau passé · non confirmé';
 return item.can_accept&&!item.my_accepted&&item.role==='provider'?'Réponse attendue':'En attente des accords';
}

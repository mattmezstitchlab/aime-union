import type {CollectiveCommitment} from './collectiveClient';
export function commitmentExamples(now=Date.now()):CollectiveCommitment[]{
 const make=(id:number,title:string,days:number,patch:Partial<CollectiveCommitment>):CollectiveCommitment=>{
  const start=new Date(now+days*86400000);start.setHours(14,0,0,0);
  return {id,title,starts_at:start.toISOString(),ends_at:new Date(start.getTime()+7200000).toISOString(),role:'provider',status:'requested',version:1,accepted_count:0,my_accepted:false,can_accept:true,...patch};
 };
 return [make(1,'Atelier collectif',3,{}),make(2,'Événement professionnel',7,{accepted_count:1,my_accepted:true,can_accept:false,version:2}),make(3,'Mariage · Camille & Gabriel',14,{role:'coordinator',status:'confirmed',accepted_count:2,can_accept:false,version:4}),make(4,'Reportage photo',-4,{status:'cancelled',can_accept:false,version:2}),make(5,'Concert privé',-7,{status:'confirmed',my_accepted:true,accepted_count:2,can_accept:false,version:4})];
}

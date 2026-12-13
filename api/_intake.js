export const INTAKE_KIND='project-intake';
export const INTAKE_STATES={new:'Nouvelle demande',qualified:'Qualifiée',active:'En suivi',closed:'Clôturée'};
const text=(v,max,required=false)=>{if(typeof v!=='string'||v.trim().length>max||(required&&!v.trim()))throw Error('Champ de suivi invalide.');return v.trim()};
export function validateIntake(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Object.hasOwn(INTAKE_STATES,raw.status))throw Error('Demande invalide.');
 const title=text(raw.title,160,true),need=text(raw.need??'',2000),nextAction=text(raw.nextAction??'',200),due=text(raw.due??'',10);
 if(due&&(!/^\d{4}-\d{2}-\d{2}$/.test(due)||!Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due))throw Error('Date invalide.');
 if(Boolean(due)!==Boolean(nextAction))throw Error('Indiquez une action et son échéance, ou laissez les deux vides.');
 if(raw.status==='closed'&&(due||nextAction))throw Error('Une demande clôturée ne possède pas d’action ouverte.');
 return {title,need,status:raw.status,nextAction,due};
}
export function nextIntake(current,raw,expected){
 const revision=current?.revision??0;
 if((current&&current.version!==1)||!Number.isSafeInteger(revision)||revision<0||revision!==expected)throw Object.assign(Error('La demande a changé. Actualisez.'),{conflict:true});
 return {version:1,revision:revision+1,intake:validateIntake(raw)};
}
export function intakeRecords(publications,ownedIds){
 const owned=new Set(ownedIds);
 return (publications||[]).flatMap(p=>{
  if(p.kind!==INTAKE_KIND||p.visibility!=='private'||!owned.has(p.workspace_id)||p.content?.version!==1||!Number.isSafeInteger(p.content.revision)||p.content.revision<1)return [];
  try{return [{id:p.id,workspace_id:p.workspace_id,revision:p.content.revision,...validateIntake(p.content.intake)}]}catch{return []}
 });
}
export function intakeDeadlines(publications,ownedIds,filter='all'){
 return intakeRecords(publications,ownedIds).filter(x=>x.status!=='closed'&&x.due&&(filter==='all'||String(x.workspace_id)===filter)).sort((a,b)=>a.due.localeCompare(b.due)||a.id-b.id);
}

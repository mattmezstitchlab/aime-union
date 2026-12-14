import {HttpError} from './_permissions.js';
export function nextLiveHistory(current,revision,validate,entry,restoreRevision,now=new Date().toISOString()){
 if(current&&current.revision!==revision)throw new HttpError(409,'Version modifiée. Rechargez.');
 if(!current&&revision!==0)throw new HttpError(409,'Version introuvable.');
 const previous=current?.previous??[];
 if(!Array.isArray(previous)||previous.length>10||previous.some(v=>!v||!Number.isSafeInteger(v.revision)||v.revision<1||v.revision>=revision||typeof v.saved_at!=='string'))throw new HttpError(409,'Historique invalide.');
 if(restoreRevision!==undefined){const old=previous.find(v=>v.revision===restoreRevision);if(!old)throw new HttpError(404,'Version indisponible.');entry=old.entry;}
 const validated=validate(entry);
 return {entry:validated,revision:revision+1,previous:current?[{revision,saved_at:now,entry:validate(current.entry)},...previous].slice(0,10):[]};
}

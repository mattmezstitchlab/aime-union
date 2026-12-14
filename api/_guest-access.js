export function normalizeMomentAccess(value){
 if(value===null)return null;
 if(!Array.isArray(value)||value.length>500||value.some(x=>!Number.isSafeInteger(x)||x<1||x>2147483647))throw Error('Sélection de moments invalide.');
 return [...new Set(value)];
}
export function guestSchedule(rows,owner,invite){
 if(owner)return rows;
 if(!invite||!Object.hasOwn(invite,'moment_access'))return [];
 let ids;try{ids=normalizeMomentAccess(invite.moment_access)}catch{return []}
 return ids===null?rows:rows.filter(r=>ids.includes(r.id));
}

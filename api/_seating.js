// ONE coordination: sum declared places, never count invitations as chairs.
// Pending and declined invitations already assigned to tables still reserve their declared places.
export const seats = guest => Number.isInteger(guest.party_size)&&guest.party_size>0?guest.party_size:0;
export const occupied = (guests,tableId,exceptId=null) => guests.filter(g=>g.table_id===tableId&&g.id!==exceptId).reduce((sum,g)=>sum+seats(g),0);
export function placementError(guests,tables,guest,tableId){
 if(tableId===null)return null;
 const table=tables.find(t=>t.id===tableId&&t.wedding_id===guest.wedding_id);
 if(!table)return 'Table introuvable dans ce mariage.';
 if(!Number.isInteger(guest.party_size)||guest.party_size<1||guest.party_size>50)return 'Nombre de places invalide.';
 if(occupied(guests,tableId,guest.id)+guest.party_size>table.capacity)return 'Capacité dépassée : choisissez une autre table.';
 return null;
}

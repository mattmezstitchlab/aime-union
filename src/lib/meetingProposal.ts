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

/** Private planning pilot. No public availability or confirmed customer bookings. */
export const BOOKING_KIND='booking-offer';
const MINUTE=60000;
export function validateOffer(input){
 if(!input||typeof input!=='object')throw new Error('Prestation invalide.');
 const title=typeof input.title==='string'?input.title.trim():'';
 const description=typeof input.description==='string'?input.description.trim():'';
 const location=typeof input.location==='string'?input.location.trim():'';
 const duration=input.duration;
 const pricing=input.pricing;
 const priceCents=pricing==='fixed'?input.priceCents:pricing==='free'?0:null;
 if(!title||title.length>120||description.length>2000||location.length>300||
 !Number.isInteger(duration)||duration<15||duration>720||duration%15!==0||
 !['fixed','free','quote'].includes(pricing)||
 (pricing==='fixed'&&(!Number.isSafeInteger(priceCents)||priceCents<1||priceCents>100000000)))throw new Error('Intitulé, durée ou tarif invalide.');
 return {title,description,location,duration,pricing,priceCents};
}
export function timeWindow(start,end,now=Date.now()){
 const a=typeof start==='string'?Date.parse(start):NaN,b=typeof end==='string'?Date.parse(end):NaN;
 if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||b-a>24*60*MINUTE||b<=now||a>now+366*24*60*MINUTE)throw new Error('Choisissez une plage future de 24 heures maximum, dans les douze prochains mois.');
 return [a,b];
}
export function possibleSlots(entries,start,end,duration,now=Date.now()){
 const [a,b]=timeWindow(start,end,now);
 if(!Number.isInteger(duration)||duration<15||duration>720||duration%15)throw new Error('Durée invalide.');
 if(!Array.isArray(entries))throw new Error('Agenda indisponible.');
 const busy=entries.map(e=>{
  const s=e.starts_at?Date.parse(e.starts_at):NaN;
  if(!Number.isFinite(s))return null;
  const f=e.ends_at?Date.parse(e.ends_at):NaN;
  // An entry without a known end is not assumed to be a zero-length event.
  return [s,Number.isFinite(f)&&f>s?f:s+24*60*MINUTE];
 }).filter(Boolean);
 const result=[];
 for(let s=a;s+duration*MINUTE<=b;s+=15*MINUTE){
  const f=s+duration*MINUTE;
  if(s<now||busy.some(([x,y])=>s<y&&f>x))continue;
  result.push({start:new Date(s).toISOString(),end:new Date(f).toISOString()});
 }
 return result;
}

export const RESOURCE_KIND='shop-resource';
export const RESOURCE_MODES=Object.freeze(['sell','rent','lend','donate','repair','share']);
const str=(v,max,required=false)=>{if(typeof v!=='string'||v.trim().length>max||(required&&!v.trim()))throw Error('Texte invalide.');return v.trim()};
export function validateResource(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Ressource invalide.');
 const title=str(raw.title,160,true),description=str(raw.description??'',2000),location=str(raw.location??'',160);
 if(!['object','equipment','space','material'].includes(raw.category))throw Error('Catégorie invalide.');
 if(!Number.isSafeInteger(raw.quantity)||raw.quantity<1||raw.quantity>100000)throw Error('Quantité invalide.');
 if(!Array.isArray(raw.modes)||raw.modes.length<1||raw.modes.length>6)throw Error('Usages invalides.');
 const seen=new Set();
 const modes=raw.modes.map(m=>{
  if(!m||!RESOURCE_MODES.includes(m.mode)||seen.has(m.mode))throw Error('Usage invalide ou dupliqué.');
  seen.add(m.mode);
  if(!['free','fixed','quote'].includes(m.pricing))throw Error('Tarification invalide.');
  if(['lend','donate'].includes(m.mode)&&m.pricing!=='free')throw Error('Prêt et don doivent être gratuits dans ce pilote.');
  if(m.pricing==='fixed'&&(!Number.isSafeInteger(m.priceCents)||m.priceCents<1||m.priceCents>100000000))throw Error('Prix invalide.');
  return {mode:m.mode,pricing:m.pricing,priceCents:m.pricing==='fixed'?m.priceCents:null,unit:m.mode==='rent'?'day':'unit'};
 });
 return {title,description,location,category:raw.category,quantity:raw.quantity,modes};
}
// Projection indicative only. All overlapping allocations consume shared physical capacity.
export function remainingCapacity(quantity,allocations,start,end){
 if(!Number.isSafeInteger(quantity)||quantity<0||!Array.isArray(allocations)||allocations.length>10000)throw Error('Capacité invalide.');
 const a=Date.parse(start),b=Date.parse(end);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)throw Error('Période invalide.');
 const changes=[[a,0],[b,0]];
 for(const x of allocations){
  if(!x||!Number.isSafeInteger(x.quantity)||x.quantity<1||!['active','cancelled'].includes(x.status))throw Error('Allocation invalide.');
  const s=Date.parse(x.start),e=Date.parse(x.end);if(!Number.isFinite(s)||!Number.isFinite(e)||e<=s)throw Error('Allocation invalide.');
  if(x.status==='active'&&s<b&&e>a){changes.push([Math.max(a,s),x.quantity],[Math.min(b,e),-x.quantity]);}
 }
 changes.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);let used=0,peak=0;for(const [,delta] of changes){used+=delta;peak=Math.max(peak,used);}
 return Math.max(0,quantity-peak);
}

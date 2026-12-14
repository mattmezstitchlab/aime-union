// Adapted from AIME ONE Cadence RunSheet: one cursor, progress, next moment.
// UNION uses absolute timestamps and never invents missing durations.
export type Slot={id:number;start:number;end:number|null;title:string};
export function cadenceWindow(rows:readonly Slot[],dayStart:number,dayEnd:number){
 const slots=rows.filter(r=>Number.isFinite(r.start)&&r.start<dayEnd&&(r.end===null?r.start>=dayStart:r.end>dayStart)).map(r=>({...r,start:Math.max(dayStart,r.start),end:r.end===null?null:Math.min(dayEnd,r.end)})).sort((a,b)=>a.start-b.start||a.id-b.id);
 const from=slots[0]?.start??dayStart;
 const until=slots.length?Math.min(dayEnd,Math.max(...slots.map(s=>s.end??s.start),from+60000)):dayEnd;
 const start=Math.max(dayStart,dayStart+Math.floor((from-dayStart)/3600000)*3600000);
 const end=Math.min(dayEnd,Math.max(start+60000,dayStart+Math.ceil((until-dayStart)/3600000)*3600000));
 return {slots,from,until,start,end};
}
export function cadenceProgress(slots:readonly Slot[],cursor:number){
 const known=slots.filter(s=>s.end!==null&&s.end>s.start);
 const progress=known.length?Math.round(100*known.reduce((sum,s)=>sum+Math.max(0,Math.min(1,(cursor-s.start)/(s.end!-s.start))),0)/known.length):null;
 return {progress,next:slots.find(s=>s.start>cursor)||null,unknown:slots.length-known.length};
}

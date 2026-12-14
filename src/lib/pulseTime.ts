export type TimeEntry={starts_at:string|null;ends_at:string|null};
export function dayPulse(date:string,rows:readonly TimeEntry[]){
 const start=new Date(date+'T00:00:00'),end=new Date(start);end.setDate(end.getDate()+1);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(+start)||start.getFullYear()!==Number(date.slice(0,4))||start.getMonth()+1!==Number(date.slice(5,7))||start.getDate()!==Number(date.slice(8,10)))throw Error('Date invalide.');
 const span=+end-+start,intervals:{start:number;end:number}[]=[],unknown:number[]=[];
 for(const row of rows){const a=Date.parse(row.starts_at||''),b=Date.parse(row.ends_at||'');if(!Number.isFinite(a))continue;if(Number.isFinite(b)&&b>a){if(a<+end&&b>+start)intervals.push({start:Math.max(a,+start),end:Math.min(b,+end)})}else if(a>=+start&&a<+end)unknown.push(a)}
 const sorted=intervals.slice().sort((a,b)=>a.start-b.start),merged:{start:number;end:number}[]=[];
 for(const v of sorted){const last=merged[merged.length-1];if(last&&v.start<=last.end)last.end=Math.max(last.end,v.end);else merged.push({...v})}
 const occupied=merged.reduce((sum,v)=>sum+v.end-v.start,0);
 const bars=Array.from({length:Math.round(span/900000)},(_,i)=>{const a=+start+i*900000,b=Math.min(+end,a+900000);return {start:a,end:b,count:intervals.filter(v=>v.start<b&&v.end>a).length,unknown:unknown.some(v=>v>=a&&v<b)}});
 return {start:+start,end:+end,span,occupiedMinutes:Math.round(occupied/60000),unknownCount:unknown.length,bars};
}
export function pulseDraftStart(date:string,minute:number){
 if(!Number.isInteger(minute)||minute<0||minute>=1440)return '';
 const {start}=dayPulse(date,[]);const d=new Date(start);d.setHours(Math.floor(minute/60),minute%60,0,0);
 if(d.getHours()!==Math.floor(minute/60)||d.getMinutes()!==minute%60)return '';
 return date+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}

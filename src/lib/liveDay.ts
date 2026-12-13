import {dayPulse} from './pulseTime';
export type LiveEntry={id:number;starts_at:string|null;ends_at:string|null};
export function liveDay<T extends LiveEntry>(day:string,entries:readonly T[],now:number){
 const {start,end}=dayPulse(day,[]);
 const rows=entries.flatMap(row=>{const a=Date.parse(row.starts_at||''),b=Date.parse(row.ends_at||'');if(!Number.isFinite(a))return [];const known=Number.isFinite(b)&&b>a;if(a>=end|| (known?b<=start:a<start))return [];return [{row,start:a,end:known?b:null,status:known?(b<=now?'past':a<=now?'current':'next'):(a>now?'next':'unknown')}];}).sort((a,b)=>a.start-b.start||a.row.id-b.row.id);
 return rows.map(item=>({...item,overlap:item.end!==null&&rows.some(other=>other.row.id!==item.row.id&&other.end!==null&&other.start<item.end!&&other.end>item.start)}));
}

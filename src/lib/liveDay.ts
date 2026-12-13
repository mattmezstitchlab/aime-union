
export type LiveEntry={id:number;starts_at:string|null;ends_at:string|null};
export function liveDay<T extends LiveEntry>(day:string,entries:readonly T[],now:number){
 const from=new Date(day+'T00:00:00'),to=new Date(from);to.setDate(to.getDate()+1);if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(+from)||from.getFullYear()!==Number(day.slice(0,4))||from.getMonth()+1!==Number(day.slice(5,7))||from.getDate()!==Number(day.slice(8,10)))throw Error('Date invalide.');const start=+from,end=+to;
 const rows=entries.flatMap(row=>{const a=Date.parse(row.starts_at||''),b=Date.parse(row.ends_at||'');if(!Number.isFinite(a))return [];const known=Number.isFinite(b)&&b>a;if(a>=end|| (known?b<=start:a<start))return [];return [{row,start:a,end:known?b:null,status:known?(b<=now?'past':a<=now?'current':'next'):(a>now?'next':'unknown')}];}).sort((a,b)=>a.start-b.start||a.row.id-b.row.id);
 return rows.map(item=>({...item,overlap:item.end!==null&&rows.some(other=>other.row.id!==item.row.id&&other.end!==null&&other.start<item.end!&&other.end>item.start)}));
}

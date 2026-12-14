export type TrackMoment={id:number;workspace_id:number|null;title:string;start:number;end:number|null};
export type TrackAssignment={id:number;workspace_id:number;agenda_id:number;person:string;role:string};
export type TrackItem={moment:TrackMoment;assignments:TrackAssignment[];overlap:boolean};
export function buildTracks(moments:readonly TrackMoment[],assignments:readonly TrackAssignment[],group:'role'|'person'|'space'='role'){
 const tracks=new Map<string,{key:string;label:string;items:TrackItem[]}>();
 for(const moment of moments){
 const matching=assignments.filter(a=>a.agenda_id===moment.id&&a.workspace_id===moment.workspace_id);
 const groups=new Map<string,{label:string;assignments:TrackAssignment[]}>();
 const add=(key:string,label:string,a?:TrackAssignment)=>{const entry=groups.get(key)||{label,assignments:[]};if(a)entry.assignments.push(a);groups.set(key,entry)};
 if(group==='space')add('space:'+String(moment.workspace_id),moment.workspace_id===null?'Personnel':'Espace '+moment.workspace_id);
 else if(!matching.length)add('unassigned','Sans responsabilité');
 else for(const a of matching){const label=group==='role'?a.role:a.person;const key=group+':'+String(moment.workspace_id)+':'+label.trim().normalize('NFC');add(key,label,a)}
 for(const [key,g] of groups){const track=tracks.get(key)||{key,label:g.label,items:[]};track.items.push({moment,assignments:group==='space'?matching:g.assignments,overlap:false});tracks.set(key,track)}
 }
 return [...tracks.values()].map(track=>({...track,items:track.items.sort((a,b)=>a.moment.start-b.moment.start||a.moment.id-b.moment.id).map(item=>({...item,overlap:item.moment.end!==null&&track.items.some(other=>other.moment.id!==item.moment.id&&other.moment.end!==null&&other.moment.start<item.moment.end!&&other.moment.end>item.moment.start)}))}));
}

type Moment={id:number;workspace_id:number|null;title:string;starts_at:string|null;ends_at:string|null;location:string|null;visibility:string};
export function accessSnapshot(spaceId:number,rows:readonly Moment[],selected:readonly number[],includeLocation=false){
 const ids=new Set(selected);
 const chosen=rows.filter(r=>r.workspace_id===spaceId&&r.visibility==='private'&&ids.has(r.id));
 if(!chosen.length||chosen.length!==ids.size)throw Error('Sélection de moments invalide.');
 const sorted=[...chosen].sort((a,b)=>Date.parse(a.starts_at||'')-Date.parse(b.starts_at||''));
 const stamp=(v:string|null)=>v&&Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Paris'}).format(new Date(v)):'Non renseigné';
 return ['Programme sélectionné · Europe/Paris',...sorted.map(r=>[stamp(r.starts_at)+(r.ends_at?' — '+stamp(r.ends_at):''),r.title,...(includeLocation&&r.location?[r.location]:[])].join(' · '))].join('\n');
}

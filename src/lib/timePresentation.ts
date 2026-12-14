/** Display only: never changes persisted times, date order or timezone. */
export function splitTimeLabel(value?:string|null):{main:string;context:string;clock:boolean}{
 const raw=value?.trim()||'';
 if(!raw)return {main:'À définir',context:'',clock:false};
 const match=raw.match(/^(?:(.*?)\s*·\s*)?([01]?\d|2[0-3])\s*(?::|h)\s*([0-5]\d)(?::[0-5]\d)?$/i);
 if(match)return {main:match[2].padStart(2,'0')+':'+match[3],context:match[1]||'',clock:true};
 return {main:raw,context:'',clock:false};
}
export function localTimeLabel(iso?:string|null):string{
 if(!iso||!Number.isFinite(Date.parse(iso)))return '';
 const d=new Date(iso);
 return new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit'}).format(d);
}
export function localDateLabel(iso?:string|null):string{
 if(!iso||!Number.isFinite(Date.parse(iso)))return '';
 return new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'}).format(new Date(iso));
}

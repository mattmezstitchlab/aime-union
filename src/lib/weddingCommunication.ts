import type {Wedding,Guest,Table} from './types';
type Context={wedding:Wedding;publicEnabled:boolean;origin:string;guest?:Guest;table?:Table};
export type MessageKind='save'|'invitation'|'relance'|'confirmation'|'table'|'merci';
export const MESSAGE_KINDS: {id:MessageKind;title:string;description:string}[]=[
 {id:'save',title:'Save the date',description:'Annoncer la date enregistrée.'},
 {id:'invitation',title:'Invitation',description:'Préparer un texte à transmettre.'},
 {id:'relance',title:'Relance RSVP',description:'Uniquement pour un invité en attente.'},
 {id:'confirmation',title:'Confirmation',description:'Uniquement pour un invité ayant accepté.'},
 {id:'table',title:'Message de table',description:'Uniquement pour une table réellement attribuée.'},
 {id:'merci',title:'Remerciements',description:'Préparer un message de remerciement.'}
];
function dateLabel(value?:string|null){if(!value)return '';const date=new Date(value);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'}).format(date):''}
export function weddingMessage(kind:MessageKind,context:Context,short=false):string|null{
 const {wedding:w,guest,table,publicEnabled,origin}=context;
 const names=[w.partner_a,w.partner_b].map(x=>x?.trim()).filter(Boolean).join(' & ');
 const date=dateLabel(w.wedding_date);
 if(!names||!date)return null;
 const place=[w.venue,w.address,w.city].map(x=>x?.trim()).filter(Boolean).join(', ');
 const details='le '+date+(place?' à '+place:'');
 const site=publicEnabled&&w.published&&w.slug?origin+'/site/'+encodeURIComponent(w.slug):'';
 const deadline=dateLabel(w.rsvp_deadline);
 const response=(deadline?'Merci de répondre avant le '+deadline+'.':'Merci de nous confirmer votre présence.')+(site?' '+site:'');
 const salutation=guest?.name?.trim()?'Bonjour '+guest.name.trim()+',':'Bonjour,';
 const lines=short?' ':'\n\n';
 let body:string;
 switch(kind){
 case 'save':body=names+' se marient '+details+'. Réservez cette date !'+(site?lines+site:'');break;
 case 'invitation':body=names+' ont le plaisir de vous inviter à leur mariage '+details+'.'+lines+response;break;
 case 'relance':if(!guest||guest.status!=='pending')return null;body=salutation+lines+'Nous attendons encore votre réponse pour notre mariage '+details+'. '+response;break;
 case 'confirmation':if(!guest||guest.status!=='accepted')return null;body=salutation+lines+'Merci pour votre réponse. Votre présence est enregistrée pour notre mariage '+details+'.'+(site?lines+site:'');break;
 case 'table':if(!guest||guest.table_id==null||!table||table.id!==guest.table_id||table.wedding_id!==w.id||!table.name.trim())return null;body=salutation+lines+'Votre table pour notre mariage est « '+table.name+' ».';break;
 case 'merci':body='Merci pour votre présence à notre mariage du '+date+'.';break;
 }
 return body+lines+names;
}

import {useState} from 'react';
import {portableIntake} from '../../api/_intake.js';
import {proposedMeeting,type BusyInterval} from '../lib/meetingProposal';
import {Button,Field,Input,Textarea} from './ui';
export default function MatchMeeting({slug,topics,agenda,agendaReady}:{slug:string;topics:string[];agenda:BusyInterval[];agendaReady:boolean}){
 const [open,setOpen]=useState(false),[start,setStart]=useState(''),[end,setEnd]=useState(''),[note,setNote]=useState(''),[packet,setPacket]=useState(''),[notice,setNotice]=useState('');
 function prepare(){setPacket('');try{
  if(!agendaReady)throw Error('Votre agenda est indisponible. Réessayez après actualisation.');
  const from=new Date(start),to=new Date(end);
  if(!Number.isFinite(+from)||!Number.isFinite(+to))throw Error('Choisissez deux horaires valides.');
  const state=proposedMeeting(from.toISOString(),to.toISOString(),agenda);
  if(state!=='clear')throw Error(state==='busy'?'Un rendez-vous chevauche ce créneau dans votre agenda.':'Votre disponibilité ne peut pas être vérifiée pour ce créneau.');
  const need=['Sujets choisis : '+topics.join(' · '),'Créneau proposé (à confirmer par les deux personnes) : '+from.toISOString()+' — '+to.toISOString(),'Fuseau de la proposition : '+Intl.DateTimeFormat().resolvedOptions().timeZone,note.trim()].filter(Boolean).join('\n');
  setPacket(JSON.stringify(portableIntake(slug,{title:'Proposition de rencontre',need}),null,2));setNotice('Proposition préparée. Rien n’a été envoyé ni réservé.');
 }catch(e){setNotice(e instanceof Error?e.message:'Proposition impossible.')}}
 return <div className="mt-3 space-y-3"><Button size="sm" variant="outline" onClick={()=>setOpen(v=>!v)}>{open?'Fermer la proposition':'Préparer une rencontre'}</Button>{open&&<div className="space-y-3 border-t border-line pt-3"><p className="text-sm text-muted">Vérifiez un créneau dans votre agenda personnel uniquement. La disponibilité de l’autre personne reste inconnue.</p><Field label="Début proposé"><Input type="datetime-local" value={start} onChange={e=>{setStart(e.target.value);setPacket('');setNotice('')}}/></Field><Field label="Fin proposée"><Input type="datetime-local" value={end} onChange={e=>{setEnd(e.target.value);setPacket('');setNotice('')}}/></Field><Field label="Message facultatif"><Textarea rows={2} maxLength={700} value={note} onChange={e=>{setNote(e.target.value);setPacket('');setNotice('')}}/></Field><p className="text-xs text-muted">Seuls les sujets communs déjà publics, les horaires choisis et votre message figurent dans le brief. Aucun détail de votre agenda n’est inclus.</p><Button disabled={!agendaReady||!start||!end} onClick={prepare}>Vérifier et préparer</Button>{packet&&<><Field label="Brief de rencontre à transmettre"><Textarea readOnly rows={7} value={packet}/></Field><Button variant="outline" onClick={async()=>{try{await navigator.clipboard.writeText(packet);setNotice('Brief copié. Transmettez-le par un canal choisi.')}catch{setNotice('Copie indisponible. Sélectionnez le texte manuellement.')}}}>Copier la proposition</Button></>}{notice&&<p role="status" className="text-sm">{notice}</p>}</div>}</div>
}

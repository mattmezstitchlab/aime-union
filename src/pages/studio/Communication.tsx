import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Copy,MessageSquare} from 'lucide-react';
import {useStudio} from '../../contexts/StudioContext';
import {Badge,Button,Card,Select,useToast} from '../../components/ui';
import {MESSAGE_KINDS,weddingMessage,type MessageKind} from '../../lib/weddingCommunication';
export default function Communication(){
 const {bundle,wedding}=useStudio();const {toast}=useToast();
 const [channel,setChannel]=useState('sms'),[kind,setKind]=useState<MessageKind>('save'),[guestId,setGuestId]=useState('');
 if(!bundle||!wedding)return null;
 const guest=bundle.guests.find(g=>String(g.id)===guestId);
 const context={wedding,publicEnabled:!!bundle.publicEnabled,origin:window.location.origin,guest,table:bundle.tables.find(t=>t.id===guest?.table_id)};
 const body=weddingMessage(kind,context,channel==='sms'),active=MESSAGE_KINDS.find(t=>t.id===kind)!;
 const pending=bundle.guests.filter(g=>g.status==='pending');
 async function copy(text:string){try{await navigator.clipboard.writeText(text);toast('Message copié. Aucun envoi automatique.')}catch{toast('Copie impossible dans ce navigateur.','error')}}
 return <div className="space-y-6"><p className="max-w-3xl text-sm text-muted">Les messages utilisent uniquement les informations enregistrées de votre mariage. Aucun lieu, horaire, délai ou numéro de table n’est inventé. UNION prépare le texte ; vous choisissez comment le transmettre.</p>
 {!context.publicEnabled||!wedding.published?<p className="border border-line bg-sand p-4 text-sm">La publication publique n’est pas ouverte : aucun lien RSVP inaccessible n’est inséré.</p>:null}
 <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]"><Card className="overflow-hidden"><p className="index-tag p-4">Modèles</p>{MESSAGE_KINDS.map(t=><button type="button" key={t.id} onClick={()=>setKind(t.id)} aria-pressed={kind===t.id} className={'block w-full border-t border-line p-4 text-left '+(kind===t.id?'bg-sand':'hover:bg-ivory')}><p className="font-semibold">{t.title}</p><p className="mt-1 text-xs text-muted">{t.description}</p></button>)}</Card>
 <Card className="min-w-0 p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{active.title}</h2><Badge tone="clay">{channel==='sms'?'Format court':'Format long'}</Badge></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="text-xs">Canal<Select value={channel} onChange={e=>setChannel(e.target.value)}>{['sms','whatsapp','email','papier'].map(c=><option key={c} value={c}>{c.toUpperCase()}</option>)}</Select></label><label className="text-xs">Invité<Select value={guestId} onChange={e=>setGuestId(e.target.value)}><option value="">Aucun invité sélectionné</option>{bundle.guests.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</Select></label></div>
 {body?<pre className="mt-5 whitespace-pre-wrap break-words border border-line bg-ivory p-5 font-sans text-sm leading-relaxed">{body}</pre>:<p className="mt-5 border border-line p-5 text-sm text-muted">Ce message nécessite des informations réelles compatibles : sélectionnez un invité concerné ou complétez votre mariage et son plan de table.</p>}
 <div className="mt-4 flex flex-wrap gap-3"><Button disabled={!body} icon={<Copy size={14}/>} onClick={()=>{if(body)void copy(body)}}>Copier le message</Button>{context.publicEnabled&&wedding.published&&<Link to={'/site/'+encodeURIComponent(wedding.slug)} className="border border-line px-4 py-2 text-sm">Ouvrir le mini-site</Link>}</div></Card></div>
 <Card className="p-6"><h2 className="flex items-center gap-2 font-bold"><MessageSquare size={16}/> Invités en attente</h2>{pending.length?pending.map(g=>{const message=weddingMessage('relance',{...context,guest:g},channel==='sms');return <div key={g.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3"><span>{g.name}</span><Button variant="outline" size="sm" disabled={!message} onClick={()=>{if(message)void copy(message)}}>Copier la relance</Button></div>}):<p className="mt-3 text-sm text-muted">{bundle.guests.length?'Aucun invité en attente.':'Aucun invité enregistré.'}</p>}</Card></div>
}

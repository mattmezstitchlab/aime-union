import {useState} from 'react';
import {Check,Heart} from 'lucide-react';
export default function WeddingExampleInteractions({kind}:{kind:'rsvp'|'guestbook'}){
 const [answer,setAnswer]=useState('oui');const [meal,setMeal]=useState('Classique');const [confirmed,setConfirmed]=useState(false);
 const messages=[['Louise','Que cette journée soit le début de mille beaux souvenirs.'],['Alexandre','Hâte de vous retrouver et de célébrer ce nouveau chapitre !'],['Les amis de l’atelier','De la lumière, des rires et beaucoup de musique.']];
 if(kind==='guestbook')return <div className="grid gap-4 sm:grid-cols-3">{messages.map(([name,body])=><article key={name} className="border border-line p-6"><Heart size={16}/><p className="mt-4 leading-relaxed">« {body} »</p><p className="mt-5 text-xs uppercase tracking-widest">{name} · Exemple</p></article>)}</div>;
 return <div className="grid gap-5 border border-line bg-white p-6 text-ink sm:p-8">
  <p className="text-xs font-semibold uppercase tracking-widest">Invitation d’exemple · Invité fictif</p>
  <div className="flex flex-wrap gap-3">{[['oui','Je serai présent(e)'],['non','Je ne pourrai pas venir']].map(([value,label])=><button type="button" key={value} aria-pressed={answer===value} className={'border px-4 py-3 text-sm '+(answer===value?'bg-ink text-white':'border-line')} onClick={()=>{setAnswer(value);setConfirmed(false)}}>{label}</button>)}</div>
  {answer==='oui'&&<label className="grid gap-2 text-sm">Préférence de menu<select className="border border-line bg-white p-3" value={meal} onChange={e=>{setMeal(e.target.value);setConfirmed(false)}}>{['Classique','Végétarien','Menu enfant'].map(m=><option key={m}>{m}</option>)}</select></label>}
  <button type="button" onClick={()=>setConfirmed(true)} className="justify-self-start bg-ink px-5 py-3 text-xs font-bold uppercase text-white">Essayer la confirmation</button>
  {confirmed&&<p role="status" className="flex items-center gap-2 text-sm"><Check size={16}/>{answer==='oui'?'Présence simulée · Menu '+meal:'Absence simulée'}. Rien n’a été envoyé.</p>}
  <p className="text-xs text-muted">Essai local, sans coordonnées personnelles ni enregistrement.</p>
 </div>;
}

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Check, Copy, LoaderCircle, LockKeyhole, X } from 'lucide-react';

export function Brand() {
  return <span className="brand"><img src="/favicon.svg" alt="" width="42" height="42"/>Cadence</span>;
}
export function TimelineMoment({time,name,venue,children}:{time:string;name:string;venue?:string;children?:ReactNode}) {
  return <>
    <time>{time}</time>
    <span className="day-info"><strong>{name}</strong>{venue && <span>{venue}</span>}{children}</span>
  </>;
}
export function Layer({children,close,className='',label}:{children:ReactNode;close:()=>void;className?:string;label:string}) {
  const ref=useRef<HTMLDivElement>(null);
  const latest=useRef(close);
  useEffect(()=>{latest.current=close;},[close]);
  useEffect(()=>{
    const old = document.activeElement as HTMLElement;
    const root=ref.current!;
    document.body.classList.add('layer-open');
    const keydown=(e:KeyboardEvent)=>{
      if(Array.from(document.querySelectorAll('.layer')).at(-1)!==root) return;
      if(e.key==='Escape' && !root.querySelector('.popup')) latest.current();
      if(e.key==='Tab') {
        const focusable=Array.from(root.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select,textarea,[tabindex="0"]')).filter(el=>el.offsetParent!==null);
        if(e.shiftKey && (document.activeElement===focusable[0] || document.activeElement===root)) {e.preventDefault();focusable.at(-1)?.focus();}
        else if(!e.shiftKey && document.activeElement===focusable.at(-1)) {e.preventDefault();focusable[0]?.focus();}
      }
    };
    root.focus({preventScroll:true});document.addEventListener('keydown',keydown);
    return ()=>{document.removeEventListener('keydown',keydown);if(document.querySelectorAll('.layer').length===0)document.body.classList.remove('layer-open');old?.focus({preventScroll:true});};
  },[]);
  return createPortal(<div className={'layer '+className} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} onMouseDown={e=>{if(e.target===e.currentTarget)close();}}>{children}</div>,document.body);
}
export function Modal({title,children,close,wide=false,icon}:{title:string;children:ReactNode;close:()=>void;wide?:boolean;icon?:ReactNode}) {
  return <Layer label={title} close={close} className="dialog-shade"><section className={'modal '+(wide?'wide-modal':'')}>
    <div className="modal-title"><div>{icon && <span className="modal-icon">{icon}</span>}<h2>{title}</h2></div><button type="button" className="icon-btn" aria-label="Fermer" onClick={close}><X/></button></div>
    {children}
  </section></Layer>;
}
export function Confirmation({title,text,action,close,confirm,busy,danger=false,icon}:{title:string;text:ReactNode;action:string;close:()=>void;confirm:()=>void;busy?:boolean;danger?:boolean;icon?:ReactNode}) {
  return <Modal title={title} close={close} icon={icon}><div className="dialog-text">{text}</div><div className="form-actions"><button className="btn secondary" disabled={busy} onClick={close}>Annuler</button><button className={'btn '+(danger?'danger':'primary')} disabled={busy} onClick={confirm}>{busy && <Spinner/>}{action}</button></div></Modal>;
}
export function Spinner(){return <LoaderCircle className="animate-spin" size={19} aria-label="Chargement"/>;}
export function Loading({error,retry}:{error?:string;retry?:()=>void}) {
  return <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center"><Brand/>{error ? <><p className="max-w-sm text-sm text-stone-600">{error}</p>{retry && <button className="btn secondary" onClick={retry}>Réessayer</button>}</> : <Spinner/>}</div>;
}
export function Notice({message,fail}:{message:string;fail:boolean}) {
  return createPortal(<div role="status" className={'notice '+(fail?'notice-error':'')}>{fail?<AlertCircle/>:<Check/>}{message}</div>,document.body);
}
export function Toggle({value,onChange,label,disabled=false}:{value:boolean;onChange:(v:boolean)=>void;label:string;disabled?:boolean}) {
  return <button className="switch" type="button" role="switch" aria-checked={value} aria-label={label} onClick={()=>onChange(!value)} disabled={disabled}><span/></button>;
}
interface FieldProps {label:string; value:string; onChange:(value:string)=>void; placeholder?:string; type?:string; rows?:number; required?:boolean; max?:number; missing?:boolean; disabled?:boolean; min?:string}
export function Field({label,value,onChange,placeholder,type='text',rows,required,max,missing,disabled,min}:FieldProps){
  const id=useId();
  const [error,setError]=useState('');
  const validate=()=>{
    if(required && !value.trim())return 'Ce champ est obligatoire.';
    if(type==='email')return 'Saisissez une adresse e-mail valide.';
    if(type==='number' && min)return `Le montant doit être supérieur ou égal à ${min}.`;
    return 'Vérifiez la valeur saisie.';
  };
  return <div className="field"><label htmlFor={id}><span>{label}{required && <span aria-hidden="true"> *</span>}</span>{missing && !value.trim() && <small className="missing" aria-hidden="true">À compléter</small>}</label>
    {rows ? <textarea id={id} rows={rows} value={value} onChange={e=>onChange(e.target.value)} required={required} placeholder={placeholder} maxLength={max||1200} disabled={disabled}/> : <input id={id} type={type} value={value} onChange={e=>{setError('');onChange(e.target.value);}} onInvalid={e=>{e.preventDefault();setError(validate());requestAnimationFrame(()=>document.getElementById(id)?.focus());}} aria-invalid={!!error} placeholder={placeholder} required={required} maxLength={max||150} disabled={disabled} min={min} step={type==='number'?'0.01':undefined} pattern={required && type==='text'?'.*\\S.*':undefined}/>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </div>;
}
export function PrivateNote({children}:{children:ReactNode}){return <div className="private-note"><LockKeyhole size={15}/><span>{children}</span></div>;}
export function CopyLink({url,label='Copier le lien'}:{url:string;label?:string}) {
  const [copied,setCopied]=useState(false); const [manual,setManual]=useState(false);
  const ref=useRef<HTMLInputElement>(null);
  async function copy(){
    let ok=false;
    try {await navigator.clipboard.writeText(url);ok=true;} catch {ref.current?.select(); try{ok=document.execCommand('copy');}catch{ok=false;}}
    if (ok){setCopied(true);setTimeout(()=>setCopied(false),2500);}else setManual(true);
  }
  return <div><div className="copy-line"><input ref={ref} aria-label="Lien à copier" readOnly value={url} onFocus={e=>e.target.select()}/><button className="btn primary" onClick={copy}>{copied?<><Check/>Copié</>:<><Copy/>{label}</>}</button></div>{manual && <p className="help mt-2">Sélectionnez le lien ci-dessus pour le copier manuellement.</p>}</div>;
}

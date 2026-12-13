import {useEffect,type ReactNode} from 'react';
import {Save,Eye,Pencil} from 'lucide-react';
import {Button} from './ui';
import {DRAFT_LABELS,type DraftState} from '../lib/editorState';
export function useDraftGuard(dirty:boolean){
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
}
export default function EditorToolbar({title,state,revision,mode,onMode,onSave,canSave=true,actions,description}:{title:string;state:DraftState;revision?:number;mode?:'edit'|'preview';onMode?:(mode:'edit'|'preview')=>void;onSave?:()=>void;canSave?:boolean;actions?:ReactNode;description?:string}){
 const busy=state==='saving';
 return <section aria-label="Commandes de l’éditeur" className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-3 sm:p-4">
 <div className="min-w-0"><p className="index-tag">UNION · Atelier de création</p><p className="mt-1 break-words font-bold">{title}</p><p role="status" aria-live="polite" className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted"><span aria-hidden="true" className={'h-2 w-2 rounded-full '+(state==='dirty'?'bg-[var(--union-state-dirty)]':state==='saved'?'bg-[var(--union-state-saved)]':'bg-[var(--union-state-idle)]')}/>{DRAFT_LABELS[state]}{revision!==undefined&&<span>· V{revision}</span>}</p>{description&&<p className="mt-1 text-xs text-muted">{description}</p>}</div>
 <div className="flex flex-wrap items-center gap-2">{mode&&onMode&&<div role="group" aria-label="Mode de création" className="flex gap-1"><Button type="button" size="sm" variant={mode==='edit'?'primary':'outline'} aria-pressed={mode==='edit'} onClick={()=>onMode('edit')} icon={<Pencil size={14}/>}>Éditer</Button><Button type="button" size="sm" variant={mode==='preview'?'primary':'outline'} aria-pressed={mode==='preview'} onClick={()=>onMode('preview')} icon={<Eye size={14}/>}>Aperçu</Button></div>}{actions}{onSave&&<Button type="button" size="sm" loading={busy} disabled={!canSave||state==='unavailable'} onClick={onSave} icon={<Save size={14}/>}>Enregistrer</Button>}</div>
 </section>
}

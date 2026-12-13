import {useEffect,type ReactNode} from 'react';
import {X} from 'lucide-react';
export default function WorkspacePanel({title,subtitle,onClose,children,footer}:{title:string;subtitle?:string;onClose:()=>void;children:ReactNode;footer?:ReactNode}){
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[onClose]);
 return <aside aria-label={title} className="fixed bottom-[76px] right-3 top-[76px] z-[45] flex w-[min(94vw,440px)] min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white shadow-xl print:hidden">
 <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3"><div className="min-w-0"><h2 className="text-lg font-bold">{title}</h2>{subtitle&&<p className="truncate text-xs text-muted">{subtitle}</p>}</div><button type="button" aria-label="Fermer le panneau" onClick={onClose} className="grid h-[var(--union-control-md)] w-[var(--union-control-md)] shrink-0 place-items-center rounded-[var(--union-radius-control)] hover:bg-sand focus-visible:outline focus-visible:outline-2"><X size={18}/></button></header>
 <div className="min-h-0 flex-1 overflow-y-auto p-[var(--union-panel-padding)]">{children}</div>
 {footer&&<footer className="border-t border-line bg-white p-3">{footer}</footer>}
 </aside>
}

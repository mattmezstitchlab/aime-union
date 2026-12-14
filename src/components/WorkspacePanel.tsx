import {useEffect,useRef,type ReactNode} from 'react';
import './union-mega.css';
import {X} from 'lucide-react';
export default function WorkspacePanel({title,subtitle,onClose,children,footer,appearance='default'}:{title:string;subtitle?:string;onClose:()=>void;children:ReactNode;footer?:ReactNode;appearance?:'default'|'editor'}){
 const closeRef=useRef(onClose);closeRef.current=onClose;
 const closeButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const origin=document.activeElement instanceof HTMLElement?document.activeElement:null;closeButton.current?.focus({preventScroll:true});const key=(e:KeyboardEvent)=>{if(e.key==='Escape')closeRef.current()};window.addEventListener('keydown',key);return()=>{window.removeEventListener('keydown',key);if(origin?.isConnected)origin.focus({preventScroll:true})}},[]);
 return <aside data-union-chrome id="union-workspace-panel" aria-label={title} className={"union-workspace-panel "+(appearance==="editor"?"union-editor-flat ":"")+(title==="Moi et mon espace"?"union-mega union-panel-form ":"union-mega ")+"fixed bottom-[calc(max(12px,env(safe-area-inset-bottom))+72px)] left-1/2 top-[76px] z-[42] flex -translate-x-1/2 w-[min(calc(100vw-24px),1040px)] min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white shadow-xl print:hidden"}>
 <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4"><div className="min-w-0 flex-1"><h2 className="text-2xl font-bold leading-tight">{title}</h2>{subtitle&&<p className="mt-1 break-words text-sm text-muted">{subtitle}</p>}</div><button ref={closeButton} type="button" aria-label="Fermer le panneau" onClick={onClose} className="grid min-h-11 w-11 shrink-0 place-items-center rounded-lg border border-line bg-white hover:bg-sand focus-visible:outline focus-visible:outline-2"><X size={21}/></button></header>
 <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5">{children}</div>
 {footer&&<footer className="border-t border-line bg-white p-4">{footer}</footer>}
 </aside>
}

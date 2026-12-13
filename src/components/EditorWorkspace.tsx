import {useState,type ReactNode} from 'react';
import {LayoutList,PanelTop,SlidersHorizontal} from 'lucide-react';
type Panel='structure'|'canvas'|'properties';
const choices=[{id:'structure',label:'Structure',Icon:LayoutList},{id:'canvas',label:'Création',Icon:PanelTop},{id:'properties',label:'Propriétés',Icon:SlidersHorizontal}] as const;
export default function EditorWorkspace({structure,canvas,properties,structureLabel='Structure',canvasLabel='Création',propertiesLabel='Propriétés',disabled=false}:{structure:ReactNode;canvas:ReactNode;properties:ReactNode;structureLabel?:string;canvasLabel?:string;propertiesLabel?:string;disabled?:boolean}){
 const [active,setActive]=useState<Panel>('canvas');
 const visible=(id:Panel)=>active===id?'block':'hidden xl:block';
 const labels={structure:structureLabel,canvas:canvasLabel,properties:propertiesLabel};
 return <div className="union-editor-workspace min-w-0">
 <div role="group" aria-label="Panneaux de l’atelier" className="union-editor-tabs mb-3 grid grid-cols-3 gap-1 border border-line bg-white p-1 xl:hidden">
 {choices.map(({id,Icon})=><button type="button" key={id} aria-pressed={active===id} onClick={()=>setActive(id)} className={'flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-semibold sm:flex-row '+(active===id?'bg-ink text-white':'hover:bg-sand')}><Icon size={15}/><span className="truncate">{labels[id]}</span></button>)}
 </div>
 <fieldset disabled={disabled} className="min-w-0 grid items-start gap-[var(--union-panel-gap)] xl:grid-cols-[minmax(170px,var(--union-panel-left))_minmax(0,1fr)_minmax(260px,var(--union-panel-right))]">
 <aside aria-label={structureLabel} className={'min-w-0 '+visible('structure')}><div className="border border-line bg-white"><p className="index-tag border-b border-line px-4 py-3">{structureLabel}</p><div className="min-w-0 p-[var(--union-panel-padding)]">{structure}</div></div></aside>
 <section aria-label={canvasLabel} className={'min-w-0 '+visible('canvas')}>{canvas}</section>
 <aside aria-label={propertiesLabel} className={'min-w-0 '+visible('properties')}><div className="border border-line bg-white"><p className="index-tag border-b border-line px-4 py-3">{propertiesLabel}</p><div className="min-w-0 p-[var(--union-panel-padding)]">{properties}</div></div></aside>
 </fieldset></div>
}

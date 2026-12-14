import type {PersonalAgendaEntry,Space} from '../contexts/SpacesContext';
export function canEditAgenda(row:PersonalAgendaEntry,owned:Space[]){return ['manual','intake-manual'].includes(row.source)&&row.visibility==='private'&&row.project_id==null&&(row.workspace_id==null||owned.some(s=>s.id===row.workspace_id))}
export function localAgendaInput(iso:string|null){if(!iso)return '';const d=new Date(iso);if(!Number.isFinite(+d))return '';const p=(n:number)=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}

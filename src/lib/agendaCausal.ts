import type {PersonalAgendaEntry} from '../contexts/SpacesContext';
import type {IntakeRecord} from './intakeTypes';
export function linkedAgendaRequest(row:PersonalAgendaEntry,requests:IntakeRecord[]){
 return row.source==='intake-manual'&&row.workspace_id!=null&&row.source_id!=null?requests.find(r=>r.id===row.source_id&&r.workspace_id===row.workspace_id):undefined;
}

import {HttpError} from './_permissions.js';
export function liveReferences(publications,workspaceId,momentId){
 return publications.filter(p=>p.workspace_id===workspaceId&&p.visibility==='private'&&(
 (['live-team','live-music'].includes(p.kind)&&p.content?.agenda_id===momentId)||
 (p.kind==='live-room'&&Array.isArray(p.content?.entry?.agenda_ids)&&p.content.entry.agenda_ids.includes(momentId))));
}
export async function assertNoLiveReferences(db,workspaceId,momentId){
 if(workspaceId==null)return;
 const r=await db.from('publications').select('id,workspace_id,kind,visibility,content').eq('workspace_id',workspaceId).eq('visibility','private').in('kind',['live-team','live-music','live-room']);
 if(r.error)throw r.error;
 if(liveReferences(r.data||[],workspaceId,momentId).length)throw new HttpError(409,'Ce moment est lié à TEAM, PLAYLIST ou ROOM. Retirez les associations avant de le supprimer ou de changer son espace.');
}

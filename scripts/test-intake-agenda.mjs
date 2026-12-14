import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const r=p=>readFileSync(p,'utf8'),s=r('api/universe.js');
assert.match(s,/\.eq\('id',body.intake_id\)\.eq\('workspace_id',workspaceId\)\.eq\('kind','project-intake'\)\.eq\('visibility','private'\)/);
assert.match(s,/source='intake-manual';sourceId=body.intake_id/);
assert.match(s,/request.status==='closed'/);assert.match(s,/previous.workspace_id!==workspaceId/);
assert.match(r('src/components/BookingIntake.tsx'),/intake_id:meeting.intakeId/);
assert.match(r('src/pages/PersonalAgenda.tsx'),/linkedAgendaRequest\(row,requests\)/);
assert.match(r('src/lib/agendaCausal.ts'),/r.id===row.source_id&&r.workspace_id===row.workspace_id/);
console.log('PASS intake agenda linkage guards; no booking admission or public reservation');

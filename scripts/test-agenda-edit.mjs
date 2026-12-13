import assert from 'node:assert/strict';import {canEditAgenda,localAgendaInput} from '../src/lib/agendaEdit.ts';const row={source:'manual',visibility:'private',project_id:null,workspace_id:1};assert.equal(canEditAgenda(row,[{id:1}]),true);assert.equal(canEditAgenda(row,[{id:2}]),false);assert.equal(canEditAgenda({...row,source:'external'},[{id:1}]),false);assert.equal(canEditAgenda({...row,project_id:7},[{id:1}]),false);assert.equal(canEditAgenda({...row,visibility:'public'},[{id:1}]),false);assert.equal(localAgendaInput(null),'');assert.equal(localAgendaInput('invalid'),'');console.log('PASS agenda edit authorization predicate and date conversion');

const {dayPulse,pulseDraftStart}=await import('../src/lib/pulseTime.ts');
const localIso=(h,m=0)=>new Date(2027,0,1,h,m).toISOString();
const pulse=dayPulse('2027-01-01',[{starts_at:localIso(9),ends_at:localIso(11)},{starts_at:localIso(10),ends_at:localIso(12)},{starts_at:localIso(14),ends_at:null}]);
assert.equal(pulse.occupiedMinutes,180);assert.equal(pulse.unknownCount,1);assert.equal(Math.max(...pulse.bars.map(b=>b.count)),2);assert.equal(pulseDraftStart('2027-01-01',540),'2027-01-01T09:00');assert.throws(()=>dayPulse('2027-02-31',[]));
console.log('PASS actual time union, unknown durations and local slot validation');

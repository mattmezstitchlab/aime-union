import assert from 'node:assert/strict';import {canEditAgenda,localAgendaInput} from '../src/lib/agendaEdit.ts';const row={source:'manual',visibility:'private',project_id:null,workspace_id:1};assert.equal(canEditAgenda(row,[{id:1}]),true);assert.equal(canEditAgenda(row,[{id:2}]),false);assert.equal(canEditAgenda({...row,source:'external'},[{id:1}]),false);assert.equal(canEditAgenda({...row,project_id:7},[{id:1}]),false);assert.equal(canEditAgenda({...row,visibility:'public'},[{id:1}]),false);assert.equal(localAgendaInput(null),'');assert.equal(localAgendaInput('invalid'),'');console.log('PASS agenda edit authorization predicate and date conversion');

const {dayPulse,pulseDraftStart}=await import('../src/lib/pulseTime.ts');
const localIso=(h,m=0)=>new Date(2027,0,1,h,m).toISOString();
const pulse=dayPulse('2027-01-01',[{starts_at:localIso(9),ends_at:localIso(11)},{starts_at:localIso(10),ends_at:localIso(12)},{starts_at:localIso(14),ends_at:null}]);
assert.equal(pulse.occupiedMinutes,180);assert.equal(pulse.unknownCount,1);assert.equal(Math.max(...pulse.bars.map(b=>b.count)),2);assert.equal(pulseDraftStart('2027-01-01',540),'2027-01-01T09:00');assert.throws(()=>dayPulse('2027-02-31',[]));
console.log('PASS actual time union, unknown durations and local slot validation');

// UNION LIVE: chronological projection of real agenda rows, not an independent event store.
{const {liveDay}=await import('../src/lib/liveDay.ts');const rows=[{id:1,starts_at:'2027-01-01T10:00:00',ends_at:'2027-01-01T12:00:00'},{id:2,starts_at:'2027-01-01T11:00:00',ends_at:'2027-01-01T13:00:00'},{id:3,starts_at:'2027-01-01T09:00:00',ends_at:null}];const result=liveDay('2027-01-01',rows,+new Date('2027-01-01T11:30:00'));if(result.length!==3||result.filter(r=>r.status==='current').length!==2||result.filter(r=>r.overlap).length!==2||result[0].status!=='unknown')throw Error('LIVE projection regression');}

{const {teamEntry}=await import('../api/_live-team.js');assert.deepEqual(teamEntry({person:' A ',role:'Accueil',status:'planned'}),{person:'A',role:'Accueil',instructions:'',status:'planned'});assert.throws(()=>teamEntry({person:'',role:'Accueil',status:'planned'}));assert.throws(()=>teamEntry({person:'A',role:'Accueil',status:'accepted'}));console.log('PASS TEAM validation');}

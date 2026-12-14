import assert from 'node:assert/strict';import {relationCommand,handleRelationPilot} from '../api/_relation-pilot.js';
const body={action:'relation-issue',workspace_id:1,intake_id:2,email:'CLIENT@example.com',title:'Suivi',update:'Message',due:null};
const c=relationCommand({...body,token:'injected',privateNote:'secret'});assert.match(c.token,/^[a-f0-9]{64}$/);assert.notEqual(c.token,'injected');assert.equal(c.email,'client@example.com');assert.ok(!('privateNote' in c));assert.throws(()=>relationCommand({...body,actor_id:'other'}));assert.throws(()=>relationCommand({...body,due:'2027-02-30'}));assert.throws(()=>relationCommand({action:'relation-revoke',id:1}));
const res={setHeader(){}};
await assert.rejects(handleRelationPilot({req:{runtimeEnv:{UNION_RELATION_PILOT_ENABLED:'false'}},user:{id:'u'},body,res}),e=>e.status===503);
await assert.rejects(handleRelationPilot({req:{runtimeEnv:{UNION_RELATION_PILOT_ENABLED:'true'}},user:{id:'u',email:'a@example.com'},body,res}),e=>e.status===403);
console.log('PASS relation command boundary, generated token, no actor override and default closed gate');

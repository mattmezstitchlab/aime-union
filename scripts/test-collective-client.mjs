import assert from 'node:assert/strict';
import {collectiveClient} from '../src/lib/collectiveClient.ts';
const sent=[];const responses=[{id:1,token:'a'.repeat(64)},{id:2},{id:3},{status:'requested'},{status:'confirmed'},{entries:[{source:'collective',source_id:3,title:'Test',starts_at:'2027-01-01T10:00:00Z',ends_at:'2027-01-01T11:00:00Z'}]},{status:'cancelled'}];
const client=collectiveClient(async body=>{sent.push(body);return responses.shift()});
await client.invite(1,'test@example.invalid');await client.acceptInvite('a'.repeat(64));await client.request({workspace_id:1,key:'k',title:'Test',start:'2027-01-01T10:00:00Z',end:'2027-01-01T11:00:00Z',providers:[2,3],actor:'forged'});assert.equal(await client.accept(3,4),'requested');assert.equal(await client.accept(3,5),'confirmed');assert.equal((await client.agenda())[0].source_id,3);assert.equal(await client.cancel(3,4),'cancelled');
assert.deepEqual(sent.map(x=>x.action),['invite','accept-invite','request','accept','accept','agenda','cancel']);assert.ok(sent.every(x=>!Object.hasOwn(x,'actor')));
await assert.rejects(()=>collectiveClient(async()=>({status:'fake'})).accept(1,2),/invalide/);await assert.rejects(()=>collectiveClient(async()=>({entries:[{source:'private-other'}]})).agenda(),/invalide/);
console.log('PASS collective client contract and fail-closed response validation');

const item={id:1,title:'Meeting',status:'requested',version:1,starts_at:'2027-01-01T10:00:00Z',ends_at:'2027-01-01T11:00:00Z',role:'provider',accepted_count:0,my_accepted:false,can_accept:true,email:'never expose'};
const received=await collectiveClient(async()=>({items:[item]})).commitments();assert.equal(received[0].id,1);assert.ok(!Object.hasOwn(received[0],'email'));await assert.rejects(()=>collectiveClient(async()=>({items:[{...item,accepted_count:3}]})).commitments(),/invalide/);

import assert from 'node:assert/strict';import {relationClient} from '../src/lib/relationClient.ts';
const item={id:1,version:1,title:'Test',update:'Next',due:'2027-06-15',status:'accepted',role:'recipient',acknowledged:false};
assert.deepEqual(await relationClient(async()=>({items:[{...item,privateNote:'secret'}]})).list(),[item]);
await assert.rejects(relationClient(async()=>({items:[{...item,status:'pending'}]})).list());
await assert.rejects(relationClient(async()=>({items:[{...item,due:'2027-02-30'}]})).list());
let sent;const c=relationClient(async b=>{sent=b;return {ok:true}});await c.revoke(1);assert.deepEqual(sent,{action:'relation-revoke',id:1,confirmed:true});
console.log('PASS relation typed projection and explicit revocation');

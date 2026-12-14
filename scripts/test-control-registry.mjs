import assert from 'node:assert/strict';import {MODULES,EVIDENCE,dependencyClosure,readiness} from '../src/lib/controlRegistry.ts';
assert.equal(new Set(MODULES.map(m=>m.id)).size,MODULES.length);
for(const m of MODULES){assert.ok(!dependencyClosure(m.id).includes(m.id));if(m.proof)assert.ok(Number.isSafeInteger(EVIDENCE[m.proof]));assert.ok(m.gate.length>0)}
assert.deepEqual(dependencyClosure('connect').sort(),['engine','pay','stock','trust']);
assert.ok(dependencyClosure('release').includes('pay'));
assert.equal(readiness().productionVerified,0);
assert.throws(()=>dependencyClosure('missing'));
assert.throws(()=>dependencyClosure('a',[{id:'a',dependencies:['b']},{id:'b',dependencies:['a']}]));
console.log('PASS control registry, dependency graph, evidence and production gate');

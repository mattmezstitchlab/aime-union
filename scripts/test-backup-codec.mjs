import assert from 'node:assert/strict';import fs from 'node:fs';import {TABLES,encryptPayload,decryptPayload,validateBackup} from './_backup-codec.mjs';
const schema=new Set();
for(const f of fs.readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql'))){for(const m of fs.readFileSync('supabase/migrations/'+f,'utf8').matchAll(/create table if not exists public\.(\w+)\s*\(/gi))schema.add(m[1]);}
assert.deepEqual([...TABLES].sort(),[...schema].sort());assert.equal(TABLES.length,27);
const payload={tables:Object.fromEntries(TABLES.map(t=>[t,[]])),counts:Object.fromEntries(TABLES.map(t=>[t,0]))};payload.tables.documents=[{id:1,title:'synthetic'}];payload.counts.documents=1;
assert.equal(validateBackup(payload),true);
const encrypted=encryptPayload(payload,'synthetic-test-secret');assert.deepEqual(decryptPayload(encrypted,'synthetic-test-secret'),payload);assert.throws(()=>decryptPayload(encrypted,'wrong-secret'));
const bad=structuredClone(payload);delete bad.tables.provider_missions;assert.throws(()=>validateBackup(bad));bad.tables.provider_missions=[];bad.counts.documents=2;assert.throws(()=>validateBackup(bad));console.log('PASS 27-table coverage, encrypted roundtrip, missing table and count validation');

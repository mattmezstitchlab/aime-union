import assert from 'node:assert/strict';import {nextJournal,derivatives} from '../api/_journal.js';import {handleJournal} from '../api/_journal-handler.js';
const raw={context:'metiers:musicien',title:'Musique live',notes:'Sujet',tone:'pratique',body:'Un article.\n\nDeuxième paragraphe.'};
const a=nextJournal(null,raw,0);assert.equal(a.revision,1);assert.equal(nextJournal(a,raw,1).revision,2);assert.throws(()=>nextJournal(a,raw,0));assert.throws(()=>nextJournal(null,{...raw,context:'bad'},0));assert.ok(derivatives(raw).instagram.includes('Musique live'));assert.ok(derivatives({...raw,body:'x'.repeat(1000)}).seoDescription.length<=155);

// Old clients cannot trigger paid generation, even with synthetic credentials supplied.
const chain={select(){return this},eq(){return this},async limit(){return {data:[{id:1}],error:null}}};
const db={from(){return chain}},user={id:'owner'},res={setHeader(){},status(){return this},json(p){this.payload=p;return this}};
await assert.rejects(handleJournal({db,user,res,body:{action:'journal-draft',operation:'generate',workspace_id:1,article:raw},env:{UNION_JOURNAL_AI_ENABLED:'true',OPENAI_API_KEY:'synthetic',UNION_JOURNAL_AI_USERS:'owner'}}),e=>e.status===410);
await handleJournal({db,user,res,body:{action:'journal-draft',operation:'capabilities',workspace_id:1}});
assert.deepEqual(res.payload,{ai:false,status:'removed',imageGeneration:false,publish:false});
console.log('PASS drafts, synchronized excerpts and paid generation removed');

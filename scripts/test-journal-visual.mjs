import assert from 'node:assert/strict';import fs from 'node:fs';import {COVERS,visualBrief,visualSettings} from '../api/_journal-visual.js';import {journalAiAvailable,journalAiStatus} from '../api/_journal-ai.js';import {nextJournal} from '../api/_journal.js';
for(const [p] of COVERS)if(p)assert.ok(fs.existsSync('public'+p),p);
const raw={title:'New York',notes:'illustration de Central Park',visualStyle:'illustration',context:'metiers:illustrateur',tone:'professionnel',body:'Texte'};
const v=visualBrief(raw,'/images/universes/artiste.jpg');assert.equal(v.image,'/images/universes/culture.jpg');assert.ok(v.prompt.includes('Central Park')&&v.prompt.includes('Illustration originale'));
assert.equal(visualBrief({...raw,cover:'/images/table.jpg'},'/images/universes/artiste.jpg').image,'/images/table.jpg');
assert.throws(()=>visualSettings({cover:'https://example.org/a.jpg'}));assert.equal(nextJournal(null,raw,0).article.visualStyle,'illustration');
assert.equal(journalAiAvailable({id:'owner'},{}),false);
assert.equal(journalAiAvailable({id:'owner'},{UNION_JOURNAL_AI_ENABLED:'true',OPENAI_API_KEY:'synthetic',UNION_JOURNAL_AI_MODEL:'test',UNION_JOURNAL_AI_USERS:'owner'}),true);
console.log('PASS contextual cover selection, visual prompts, private configuration gate');

const config={UNION_JOURNAL_AI_ENABLED:'true',OPENAI_API_KEY:'synthetic',UNION_JOURNAL_AI_MODEL:'test',UNION_JOURNAL_AI_USERS:'owner'};
assert.equal(journalAiStatus({id:'owner'},{}),'disabled');
assert.equal(journalAiStatus({id:'owner'},{...config,OPENAI_API_KEY:''}),'configuration_missing');
assert.equal(journalAiStatus({id:'other'},config),'account_not_allowed');
assert.equal(journalAiStatus({id:'owner',is_anonymous:true},config),'authentication_required');
assert.equal(journalAiStatus({id:'owner'},config),'ready');

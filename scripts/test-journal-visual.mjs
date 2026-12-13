import assert from 'node:assert/strict';import fs from 'node:fs';import {COVERS,visualBrief,visualSettings} from '../api/_journal-visual.js';import {nextJournal} from '../api/_journal.js';
for(const [p] of COVERS)if(p)assert.ok(fs.existsSync('public'+p),p);
const raw={title:'New York',notes:'illustration de Central Park',visualStyle:'illustration',context:'metiers:illustrateur',tone:'professionnel',body:'Texte'};
const v=visualBrief(raw,'/images/universes/artiste.jpg');assert.equal(v.image,'/images/universes/culture.jpg');assert.ok(v.prompt.includes('Central Park')&&v.prompt.includes('Illustration originale'));
assert.equal(visualBrief({...raw,cover:'/images/table.jpg'},'/images/universes/artiste.jpg').image,'/images/table.jpg');
assert.throws(()=>visualSettings({cover:'https://example.org/a.jpg'}));assert.equal(nextJournal(null,raw,0).article.visualStyle,'illustration');
console.log('PASS contextual cover selection and visual briefs');

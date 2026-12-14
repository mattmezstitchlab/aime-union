import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {UNIVERSES,initialWorkspaceBlocks} from '../api/_universes.js';import {projectLegacySeed} from '../api/_legacy-vitrine.js';
const old=JSON.parse(readFileSync('scripts/fixtures/legacy-workspace-blocks.json','utf8'));
for(const universe of UNIVERSES){
 const b=initialWorkspaceBlocks(universe.id,'Nom réel');
 assert.equal(b[0].title,'Nom réel');assert.ok(b.length>=6,universe.id);assert.ok(b.every(x=>!x.items||x.items.length===0));assert.ok(b.every(x=>!x.body&&!x.subtitle&&!x.email&&!x.address&&!x.profile));
 const row={kind:'site',slug:'accueil',visibility:'public',content:{blocks:old[universe.id]}},space={universe:universe.id,title:'Nom réel'};
 const projected=projectLegacySeed(row,space);
 assert.equal(projected.legacy_seed,true,universe.id);assert.deepEqual(projected.content.blocks,b);
 assert.equal(projectLegacySeed({...row,visibility:'private'},space).legacy_seed,undefined);
 const changed={...row,content:{blocks:row.content.blocks.map((x,i)=>i===0?{...x,title:'Contenu modifié'}:x)}};
 assert.equal(projectLegacySeed(changed,space),changed);
 assert.equal(row.content.blocks[0].title,old[universe.id][0].title);
}
const source=readFileSync('api/universe.js','utf8'),branch=source.slice(source.indexOf("if (action === 'workspace')"),source.indexOf("/* Owner-only opt-in catalog vocabulary"));
assert.doesNotMatch(branch,/from\('publications'\)\.insert/);
assert.match(branch,/clean.published===true/);
assert.match(source,/visibility === 'public'\) throw new HttpError\(409/);
console.log('PASS 12 blank workspace templates, exact legacy seeds projected without mutation, explicit publication only');

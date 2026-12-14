import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {COMPONENTS,PRESETS,getComponent,emptyComponent,createPreset,recommendedPresets} from '../api/_components.js';import {UNIVERSES,UNIVERSAL_BLOCKS} from '../api/_universes.js';import {prepareSnapshot} from '../api/_publish-pilot.js';
assert.equal(COMPONENTS.length,9);assert.equal(new Set(COMPONENTS.map(c=>c.id)).size,9);assert.deepEqual(UNIVERSAL_BLOCKS.map(c=>c.key),COMPONENTS.map(c=>c.id));
const renderer=readFileSync('src/components/UniversalSite.tsx','utf8');for(const c of COMPONENTS){assert.ok(renderer.includes("case '"+c.id+"'"));assert.equal(emptyComponent(c.id).type,c.id)}
assert.equal(PRESETS.length,26);assert.equal(new Set(PRESETS.map(p=>p.id)).size,26);
for(const p of PRESETS){assert.ok(getComponent(p.type));for(const u of p.universes)assert.ok(UNIVERSES.some(x=>x.id===u));const b=createPreset(p.id);assert.equal(b.type,p.type);assert.ok(!b.items||b.items.length===0);assert.ok(!b.bindings)}
for(const u of UNIVERSES)assert.ok(recommendedPresets(u.id).length>=2);
const a=createPreset('profile'),b=createPreset('profile');a.profile.name='Local';assert.equal(b.profile.name,'');assert.throws(()=>emptyComponent('unknown'));assert.throws(()=>createPreset('unknown'));
const s={slug:'atelier',title:'Atelier',universe:'professionnel',branding:{}};assert.throws(()=>prepareSnapshot(s,{blocks:[emptyComponent('video')]}));assert.equal(prepareSnapshot(s,{blocks:[createPreset('faq')]}).site.blocks[0].type,'faq');
console.log('PASS component registry, all 12 universe suggestions, 26 independent presets and unchanged publication boundary');

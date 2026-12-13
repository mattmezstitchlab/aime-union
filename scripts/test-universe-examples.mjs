import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {UNIVERSES} from '../api/_universes.js';
import {getUniverseExample} from '../src/lib/universeExamples.ts';
import {DEMO_PUBLIC_BUNDLE} from '../src/lib/demo.ts';
const universes=UNIVERSES.filter(u=>u.id!=='mariage');assert.equal(universes.length,11);
for(const u of universes){const e=getUniverseExample(u);assert.ok(e,u.id);assert.ok(e.blocks.length>=9,u.id);assert.ok(e.blocks.every(b=>b.title?.trim()),u.id);for(const b of e.blocks){if(['intro','text'].includes(b.type))assert.ok(b.body?.length>80,u.id);if(['list','gallery','agenda','faq'].includes(b.type)){assert.ok(b.items?.length>=2,u.id);assert.ok(b.items.every(x=>x.body?.length>10),u.id);}for(const image of [b.image,...(b.items||[]).map(x=>x.image)].filter(Boolean))assert.ok(existsSync('public'+image),image);}}
assert.equal(DEMO_PUBLIC_BUNDLE.sections.length,12);assert.ok(DEMO_PUBLIC_BUNDLE.schedule.length>=8);assert.ok(DEMO_PUBLIC_BUNDLE.sections.find(s=>s.section_key==='registry').content.items.length>=3);console.log('11 enriched examples + wedding content verified');

const landing=readFileSync('src/pages/UniversalLanding.tsx','utf8');
const hero=landing.indexOf('<UniverseHeroCarousel '),preview=landing.indexOf('<UniverseDevicePreview '),universesSection=landing.indexOf('<AimeUniverseDeck ');
assert.ok(hero>=0&&preview>hero&&universesSection>preview,'Interactive devices must sit between hero and universe deck');
assert.ok(landing.includes('examplePath={universeExamplePath(\'mariage\')}'),'Reuse canonical wedding demo');
console.log('Landing interactive desktop/mobile showcase placement verified');

assert.doesNotMatch(landing,/MySpaces|useSpaces|activeSpace/);assert.match(readFileSync('src/components/AimeUniverseDeck.tsx','utf8'),/id="univers"/);

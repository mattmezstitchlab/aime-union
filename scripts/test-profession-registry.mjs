import assert from 'node:assert/strict';
import {PROFESSIONS,PROPOSED_UNIVERSES} from '../src/lib/professionRegistry.ts';
import {EXAMPLE_PROFILES,VITRINE_DETAILS} from '../src/lib/vitrineProfiles.ts';
import {UNIVERSES} from '../api/_universes.js';
assert.equal(new Set(PROFESSIONS.map(p=>p.id)).size,PROFESSIONS.length);assert.equal(PROPOSED_UNIVERSES.length,12);assert.equal(UNIVERSES.length,12);for(const p of PROFESSIONS){assert.ok(UNIVERSES.some(u=>u.id===p.universe));assert.ok(p.fields.length>=4&&p.offers.length===3);}for(const u of UNIVERSES){assert.ok(EXAMPLE_PROFILES[u.id]?.name);assert.ok(VITRINE_DETAILS[u.id]?.length>=3);}console.log(PROFESSIONS.length+' professions and 12 identity cards validated');

import {bookingTemplates,localBookingWindows} from '../src/lib/bookingTemplates.ts';
for(const p of PROFESSIONS){assert.deepEqual(bookingTemplates(p.id),p.offers);assert.equal(bookingTemplates(p.id).length,3)}
assert.deepEqual(bookingTemplates('unknown'),[]);
const windows=localBookingWindows('2027-01-30','09:00','18:00',3);assert.deepEqual(windows.map(w=>w.day),['2027-01-30','2027-01-31','2027-02-01']);assert.ok(windows.every(w=>Date.parse(w.windowEnd)-Date.parse(w.windowStart)===9*3600000));
assert.equal(localBookingWindows('2027-01-30','09:00','18:00',7).length,7);
for(const args of [['2027-02-30','09:00','18:00',1],['2027-01-30','18:00','09:00',1],['2027-01-30','09:00','18:00',8]])assert.throws(()=>localBookingWindows(...args));
console.log('Booking templates and calendar windows verified');

import {professionTemplate,PROFESSION_EXAMPLES} from '../src/lib/professionExamples.ts';
for(const p of PROFESSIONS){const u=UNIVERSES.find(u=>u.id===p.universe);const model=professionTemplate(p.id,u.cover);assert.ok(model?.blocks.find(b=>b.type==='hero')?.profile);assert.ok(model.blocks.some(b=>b.type==='list'&&b.items?.length===p.fields.length));assert.ok(model.blocks.some(b=>b.type==='contact'));}
assert.equal(Object.keys(PROFESSION_EXAMPLES).length,8);assert.equal(professionTemplate('absent',''),null);console.log('Profession example routes and editable scaffolds verified');

import {professionConfig,professionBlocks,professionUniverse} from '../api/_profession-config.js';
for(const p of PROFESSIONS){const u=professionUniverse(p),c=professionConfig(p.id,u,{[p.fields[0]]:'Valeur réelle'});assert.equal(c.id,p.id);assert.equal(professionBlocks([{type:'hero'},{type:'contact'}],{profession:c},u)[1].items[0].body,'Valeur réelle');assert.throws(()=>professionConfig(p.id,u,{unknown:'x'}));}
assert.throws(()=>professionConfig('absent','professionnel'));console.log('PASS profession selection and field validation');

import assert from 'node:assert/strict';
import {PROFESSIONS,PROPOSED_UNIVERSES} from '../src/lib/professionRegistry.ts';
import {EXAMPLE_PROFILES,VITRINE_DETAILS} from '../src/lib/vitrineProfiles.ts';
import {UNIVERSES} from '../api/_universes.js';
assert.equal(new Set(PROFESSIONS.map(p=>p.id)).size,PROFESSIONS.length);assert.equal(PROPOSED_UNIVERSES.length,12);assert.equal(UNIVERSES.length,12);for(const p of PROFESSIONS){assert.ok(UNIVERSES.some(u=>u.id===p.universe));assert.ok(p.fields.length>=4&&p.offers.length===3);}for(const u of UNIVERSES){assert.ok(EXAMPLE_PROFILES[u.id]?.name);assert.ok(VITRINE_DETAILS[u.id]?.length>=3);}console.log(PROFESSIONS.length+' professions and 12 identity cards validated');

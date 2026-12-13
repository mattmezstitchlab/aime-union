import assert from 'node:assert/strict';import {normalizeSearch,rankSearch,catalogSearch,ownedSpaceSearch} from '../src/lib/searchRegistry.ts';import {PROFESSIONS} from '../src/lib/professionRegistry.ts';import {UNIVERSES} from '../api/_universes.js';
const items=catalogSearch(UNIVERSES,PROFESSIONS);
assert.equal(items.length,UNIVERSES.length+PROFESSIONS.length);
assert.equal(normalizeSearch('  Échéance / Réservation '),'echeance reservation');
assert.equal(rankSearch(items,'saxophoniste')[0].path,'/metiers/musicien');
assert.ok(rankSearch(items,'identite visuelle').some(x=>x.id==='profession:graphiste'));
assert.ok(rankSearch(items,'location salle').some(x=>x.id==='profession:lieu'));
assert.deepEqual(rankSearch(items,'   '),[]);assert.deepEqual(rankSearch(items,'zzzzzzzz'),[]);
const privateItems=ownedSpaceSearch([{id:7,title:'Atelier Éclat',universe:'professionnel',slug:'eclat'},{id:-1,title:'Invalid',universe:'professionnel',slug:'bad'}],UNIVERSES);
assert.equal(privateItems.length,1);assert.equal(rankSearch(privateItems,'eclat')[0].path,'/espaces?space=7');assert.deepEqual(rankSearch(items,'eclat'),[]);
console.log('PASS local search, accent normalization, métier offers, owner space projection');

const {matchExchange,readExchange}=await import('../src/lib/exchangeMatch.ts');
assert.deepEqual(matchExchange({offers:['Musique'],seeks:['Ébénisterie']},{offers:['ebenisterie'],seeks:['musique','Musique']}),{learn:['ebenisterie'],teach:['musique'],kind:'reciprocal'});
assert.equal(matchExchange({offers:[],seeks:['bois']},{offers:['boisson'],seeks:[]}).kind,'none');
assert.equal(matchExchange({seeks:['Piano']},{offers:['piano']}).kind,'learn');
assert.equal(matchExchange({offers:['Piano']},{seeks:['piano']}).kind,'teach');
assert.deepEqual(readExchange({offers:[123,'Bois'],seeks:null}),{offers:['Bois'],seeks:[]});
console.log('PASS private local reciprocal matching, exact normalized topics and malformed data');

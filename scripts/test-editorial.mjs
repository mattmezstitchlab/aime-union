import assert from 'node:assert/strict';import {editorialQuality,editorialInstructions,articleBlocks,editorialSettings} from '../api/_editorial.js';
assert.equal(editorialQuality('Une phrase avec beaucoup de mots utiles. Une phrase avec beaucoup de mots utiles.').duplicates,1);
assert.equal(editorialQuality('Un contenu utile doit distinguer les objectifs.').generic,true);
assert.equal(editorialQuality('## Un angle\n\nUn texte.').headings,1);
assert.equal(articleBlocks('Intro\n\n## Angle\n\nTexte')[1].heading,'Angle');
assert.throws(()=>editorialSettings({format:'unknown'}));
assert.ok(editorialInstructions({format:'interview'}).includes('sans réponses fictives'));
console.log('PASS editorial format, preview parsing, repetition indicators');

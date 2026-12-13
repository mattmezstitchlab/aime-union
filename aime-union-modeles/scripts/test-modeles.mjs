import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getUniverse, UNIVERSES, modelsFor, instantiateModel, UNIVERSAL_BLOCKS } from '../api/_universes.js';

const ids = new Set();
const types = new Set(UNIVERSAL_BLOCKS.map(({ key }) => key));
for (const space of UNIVERSES) {
  const choices = modelsFor(space.id);
  assert(choices.length > 0, space.id);
  assert.equal(instantiateModel(space.id, 'unknown', 'Exemple'), null);
  for (const choice of choices) {
    ids.add(choice.id);
    assert(choice.universes.every((key) => getUniverse(key)?.id === key));
    const blocks = instantiateModel(space.id, choice.id, 'Espace de contrôle');
    assert.equal(blocks[0].type, 'hero');
    assert.equal(blocks.at(-1).type, 'contact');
    assert(!blocks[0].cta || blocks.some((b) => b.type === blocks[0].ctaTarget));
    for (const block of blocks) {
      assert(types.has(block.type));
      for (const item of [block, ...(block.items || [])]) {
        if (item.image)
          assert(
            /^\/images\/aime-one\/[a-z0-9-]+\.webp$/.test(item.image) && existsSync('public' + item.image),
          );
        assert(!item.email && !item.contact && !item.token && !item.archived && !item._private);
      }
    }
    const baseline = structuredClone(choice.blocks);
    blocks[0].title = 'Ne pas propager';
    assert.deepEqual(choice.blocks, baseline);
    assert.notEqual(instantiateModel(space.id, choice.id, 'Autre espace')[0].title, blocks[0].title);
  }
}
assert.equal(ids.size, 20);
assert.equal(modelsFor('personnalise').length, ids.size);
assert.equal(modelsFor('__proto__').length, 0);
assert.equal(instantiateModel('culture', 'modele-dj', 'Autre métier'), null);
assert.equal(instantiateModel('mariage', 'modele-faire-part', 'Clara & Zoé')[0].title, 'Clara & Zoé');
console.log(
  `${ids.size} modèles AIME ONE · ${UNIVERSES.length} univers · blocs, images, compatibilité et isolation validés.`,
);

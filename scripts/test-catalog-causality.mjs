import assert from 'node:assert/strict';
import {catalogVocabulary,catalogLinkPatch,catalogResetPatch} from '../api/_catalog-causality.js';
import {UNIVERSES} from '../api/_universes.js';
for(const config of UNIVERSES){
 const space={universe:config.id,branding:{accent:'#000'},vocabulary:{project:'Local'}};
 assert.deepEqual(catalogVocabulary(space,config),{project:'Local'});
 const linked={...space,...catalogLinkPatch(space,config,'link')};
 const updated={...config,vocabulary:{...config.vocabulary,project:'New default',extra:'New term'}};
 assert.equal(catalogVocabulary(linked,updated).project,'Local');
 assert.equal(catalogVocabulary(linked,updated).extra,'New term');
 const reset={...linked,...catalogResetPatch(linked,updated)};
 assert.equal(catalogVocabulary(reset,updated).project,'New default');
 const frozen={...reset,...catalogLinkPatch(reset,updated,'unlink')};
 assert.equal(catalogVocabulary(frozen,{...updated,vocabulary:{project:'Later'}}).project,'New default');
 assert.equal(frozen.branding.accent,'#000');
 assert.equal(catalogVocabulary({...linked,universe:'wrong'},config).extra,undefined);
}
console.log('PASS 12 universe vocabulary inheritance, overrides, reset and freeze');

// Recognize only exact, untouched historical seed payloads. Never rewrite storage on read.
import {createHash} from 'node:crypto';
import {initialWorkspaceBlocks} from './_universes.js';
const fingerprints=Object.freeze({
  "mariage": "d35c7357f8c8263ad7ecf2ec31b481f038a10f05d0e9cddd5c1bc22398cca7da",
  "professionnel": "9a13a389f220a6f18d96c87058f49274be8a079d5ed960f498f687695363bce7",
  "portefeuille": "e449258e5fab7b21a029643f7dce5c104425fec908ab57cbd6d90154a4f187c4",
  "artiste": "9191d8abe7be0c1a9effc23aa957aeb8d3ffaa8540750027b8903d92955a50d1",
  "association": "61d505ec008a1b504d423bc1cb0f14c19fd172c65c1bffcd39f6f5779c61b83c",
  "culture": "780f0ec401061d9b6e7a877bec91c9e57df20335d04bf1164379c34e71299eec",
  "territoire": "36c6018e215321b88ac5d609125d4d3e8a69900af671f6ce1d5094a591e952d8",
  "entreprise": "4ea56c75dc5ab79164966d24b8966f9b9aaa86d73d2b76dc632ac5d84be7bcab",
  "tourisme": "4438d11acbc18e3cad6da62e8dc1d74a5c2b698801a3c9f6b6f17565f69851cb",
  "evenement": "d730e7cb52dcbc2e19d8b67e9e0ecb10da21524e9370ff9269fb25320f3ffb7c",
  "personnel": "9c83a9405b78be8e9ec60893486294bf7046cb0765a609ba4f361d750ccbba93",
  "personnalise": "2879b77ba13b5df7fd0f3f9c671ae069940fbeb934772b5f4e04b64ba4e578f6"
});
const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
export function projectLegacySeed(row,workspace){
 if(!workspace||row.kind!=='site'||row.slug!=='accueil'||row.visibility!=='public'||!Object.hasOwn(fingerprints,workspace.universe)||!row.content||Object.keys(row.content).length!==1||!Array.isArray(row.content.blocks))return row;
 if(createHash('sha256').update(canonical(row.content)).digest('hex')!==fingerprints[workspace.universe])return row;
 return {...row,legacy_seed:true,content:{blocks:initialWorkspaceBlocks(workspace.universe,workspace.title)}};
}

import {validateSiteBindings} from './_causality.js';
// Draft history only. Embedded in one private JSON document for atomic compare-and-swap.
// Not immutable audit evidence, no signed documents, no public exposure.
export const HISTORY_LIMIT=10;
const MAX_BYTES=1000000;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const clone=v=>JSON.parse(JSON.stringify(v));
export function readDraftHistory(content){
 const h=content?.draft_history;
 if(h===undefined)return {schema:1,revision:0,previous:[]};
 if(!plain(h)||h.schema!==1||!Number.isSafeInteger(h.revision)||h.revision<1||!Array.isArray(h.previous)||h.previous.length>HISTORY_LIMIT||h.previous.some(x=>!plain(x)||!Number.isSafeInteger(x.revision)||x.revision<0||x.revision>=h.revision||typeof x.saved_at!=='string'||!Number.isFinite(Date.parse(x.saved_at))||!Array.isArray(x.blocks)||!validateSiteBindings({blocks:x.blocks},'private'))||new Set(h.previous.map(x=>x.revision)).size!==h.previous.length)throw Error('Historique invalide.');
 return h;
}
export function nextDraftContent(current,blocks,expected,now=new Date().toISOString()){
 const h=readDraftHistory(current);
 if(expected!==h.revision)throw Object.assign(Error('Le brouillon a changé. Rechargez avant de poursuivre.'),{code:'conflict'});
 if(!Array.isArray(blocks)||blocks.length>200||!blocks.every(plain)||!validateSiteBindings({blocks},'private'))throw Error('Blocs invalides.');
 const previous=Array.isArray(current?.blocks)?[{revision:h.revision,saved_at:now,blocks:clone(current.blocks)},...h.previous].slice(0,HISTORY_LIMIT):h.previous;
 const result={...(current||{}),blocks:clone(blocks),draft_history:{schema:1,revision:h.revision+1,previous}};
 if(new TextEncoder().encode(JSON.stringify(result)).length>MAX_BYTES)throw Error('Historique trop volumineux. Réduisez le contenu.');
 return result;
}
export function restoreDraftContent(current,revision,expected,now){
 const h=readDraftHistory(current),entry=h.previous.find(v=>v.revision===revision);
 if(!entry)throw Error('Version indisponible.');
 return nextDraftContent(current,entry.blocks,expected,now);
}
export function publicSiteContent(content){
 if(!plain(content))return {};
 const {draft_history,public_snapshot,...safe}=content;
 return safe;
}

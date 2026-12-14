// Explicit, versioned references; no dynamic paths, arbitrary IDs or remote fetch.
export const CAUSAL_FIELDS=Object.freeze(['title','subtitle','name','role','location','description']);
const allowed=Object.freeze({title:['workspace.title'],subtitle:['workspace.title','identity.headline'],name:['identity.display_name','workspace.title'],role:['identity.headline'],location:['identity.city'],description:['identity.bio']});
export function validBinding(field,b){
 if(!Object.hasOwn(allowed,field)||!b||typeof b!=='object'||Array.isArray(b)||b.version!==1)return false;
 return b.mode==='live'?allowed[field].includes(b.source)&&Object.keys(b).every(k=>['version','mode','source'].includes(k)):b.mode==='snapshot'?typeof b.value==='string'&&b.value.length<=4000&&Object.keys(b).every(k=>['version','mode','value'].includes(k)):false;
}
export function resolveBinding(field,b,context,custom=''){
 if(b===undefined)return typeof custom==='string'?custom:'';
 if(!validBinding(field,b))return '';
 if(b.mode==='snapshot')return b.value;
 if(b.source==='workspace.title')return typeof context?.workspaceTitle==='string'?context.workspaceTitle:'';
 // Identity references are owner-preview only in V1; never infer public consent.
 if(context?.audience!=='owner'||!context.identity)return '';
 const key=b.source.slice('identity.'.length);
 return typeof context.identity[key]==='string'?context.identity[key]:'';
}
export function resolveHero(block,context){
 if(block?.type!=='hero'||!block.bindings)return block;
 const out={...block};
 for(const field of ['title','subtitle'])if(Object.hasOwn(block.bindings,field))out[field]=resolveBinding(field,block.bindings[field],context,block[field]);
 if(block.profile){out.profile={...block.profile};for(const field of ['name','role','location','description'])if(Object.hasOwn(block.bindings,field))out.profile[field]=resolveBinding(field,block.bindings[field],context,block.profile[field]);}
 return out;
}
export function validateSiteBindings(content,visibility){
 if(!Array.isArray(content?.blocks))return true;
 for(const block of content.blocks){
  if(!block||!Object.hasOwn(block,'bindings'))continue;
  const b=block.bindings;
  if(block.type!=='hero'||!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).some(field=>!validBinding(field,b[field])))return false;
  if(visibility!=='private'&&Object.values(b).some(v=>v.mode==='live'&&v.source.startsWith('identity.')))return false;
 }
 return true;
}

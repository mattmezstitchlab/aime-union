// Explicit per-space inheritance. Legacy spaces remain custom until owner opts in.
// Stored in branding metadata to avoid modifying the hosted schema.
// No permissions, publication status, instruments or user data are derived.
export const CATALOG_LINK_VERSION=1;
export function isCatalogLink(link,universe){
 return !!link&&typeof link==='object'&&!Array.isArray(link)&&link.version===1&&link.universe===universe&&link.mode==='live'&&Object.keys(link).every(k=>['version','universe','mode'].includes(k));
}
export function catalogVocabulary(space,config){
 const current=space?.vocabulary||{};
 if(!config||config.id!==space?.universe||!isCatalogLink(space?.branding?.catalogLink,space.universe))return {...current};
 // Explicit existing vocabulary entries are overrides, including empty strings.
 return {...config.vocabulary,...current};
}
export function catalogLinkPatch(space,config,operation){
 if(!config||config.id!==space.universe||!['link','unlink'].includes(operation))throw Error('Configuration inconnue.');
 const branding={...(space.branding||{})};
 if(operation==='unlink'){
  delete branding.catalogLink;
  return {branding,vocabulary:catalogVocabulary(space,config)};
 }
 // Link only missing keys by default. Existing values never silently lost.
 branding.catalogLink={version:1,universe:space.universe,mode:'live'};
 return {branding,vocabulary:{...(space.vocabulary||{})}};
}
export function catalogResetPatch(space,config){
 if(!config||config.id!==space.universe||!isCatalogLink(space.branding?.catalogLink,space.universe))throw Error('Liaison inactive.');
 return {vocabulary:{}};
}

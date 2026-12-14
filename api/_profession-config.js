import {PROFESSIONS} from './_professions.js';
export function professionUniverse(p){return p.universe==='mariage'?'professionnel':p.universe}
export function getProfession(id){return PROFESSIONS.find(p=>p.id===id)||null}
export function professionConfig(id,universe,values={}){
 const p=getProfession(id);if(!p||professionUniverse(p)!==universe)throw Error('Métier incompatible avec cet univers.');
 if(!values||typeof values!=='object'||Array.isArray(values))throw Error('Informations métier invalides.');
 const clean={};for(const [k,v] of Object.entries(values)){if(!p.fields.includes(k)||typeof v!=='string'||v.length>2000)throw Error('Champ métier invalide.');if(v.trim())clean[k]=v.trim();}
 return {version:1,id:p.id,values:clean};
}
export function professionBlocks(base,branding,universe){
 const id=branding?.profession?.id,p=getProfession(id);if(!p||professionUniverse(p)!==universe)return base;
 return [...base.slice(0,-1),{type:'list',title:'Informations métier · '+p.label,items:p.fields.map(title=>({title,body:typeof branding.profession.values?.[title]==='string'?branding.profession.values[title]:''}))},base[base.length-1]];
}

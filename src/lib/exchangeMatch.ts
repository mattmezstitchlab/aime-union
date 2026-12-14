import {normalizeSearch} from './searchRegistry.ts';
export type ExchangeTopics={offers?:unknown;seeks?:unknown};
function topics(value:unknown):string[]{
 if(!Array.isArray(value))return [];
 return value.filter((v):v is string=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=80).slice(0,12);
}
export function readExchange(value:unknown):{offers:string[];seeks:string[]}{
 if(!value||typeof value!=='object')return {offers:[],seeks:[]};
 const raw=value as ExchangeTopics;
 return {offers:topics(raw.offers),seeks:topics(raw.seeks)};
}
function overlap(local:unknown,remote:unknown):string[]{
 const keys=new Set(topics(local).map(normalizeSearch).filter(Boolean));
 const seen=new Set<string>();
 return topics(remote).filter(v=>{const key=normalizeSearch(v);if(!key||!keys.has(key)||seen.has(key))return false;seen.add(key);return true});
}
export function matchExchange(mine:ExchangeTopics,other:ExchangeTopics){
 const learn=overlap(mine.seeks,other.offers),teach=overlap(mine.offers,other.seeks);
 return {learn,teach,kind:learn.length&&teach.length?'reciprocal':learn.length?'learn':teach.length?'teach':'none'};
}

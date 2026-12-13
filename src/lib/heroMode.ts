import {useSyncExternalStore} from 'react';
export type HeroMode='universes'|'professions';
let mode:HeroMode|null=null;
const listeners=new Set<()=>void>();
export function setHeroMode(next:HeroMode){if(mode===next)return;mode=next;listeners.forEach(fn=>fn())}
function subscribe(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}
export function useHeroMode(){return useSyncExternalStore(subscribe,()=>mode,()=>null)}

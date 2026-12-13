import {UNIVERSES} from './universes';
import {relevantWorkshopTools,WORKSHOP_TOOLS} from './workshopRegistry';
export function composeUniverses(ids:string[]){
 if(!Array.isArray(ids)||ids.length>8||new Set(ids).size!==ids.length||ids.some(id=>!UNIVERSES.some(u=>u.id===id)))throw Error('Choisissez jusqu’à huit univers connus et distincts.');
 const universes=ids.map(id=>UNIVERSES.find(u=>u.id===id)!);
 const tools=WORKSHOP_TOOLS.filter(t=>universes.some(u=>relevantWorkshopTools(u.id).some(x=>x.id===t.id))).map(t=>({...t,universes:universes.filter(u=>relevantWorkshopTools(u.id).some(x=>x.id===t.id)).map(u=>u.label)}));
 return {universes,tools};
}

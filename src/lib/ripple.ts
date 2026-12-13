import {estimateService} from './fusion.ts';
export type Scenario={fee:number;hours:number;km:number;rate:number;speed:number};
export function compareScenarios(reference:Scenario,proposal:Scenario){
 const before=estimateService(reference),after=estimateService(proposal);
 const delta={total:Math.round((after.total-before.total)*100)/100,travelCost:Math.round((after.travelCost-before.travelCost)*100)/100,travelHours:after.travelHours-before.travelHours,occupiedHours:after.occupiedHours-before.occupiedHours,hourly:after.hourly-before.hourly};
 if(!Object.values(delta).every(Number.isFinite))throw Error('Écart hors limites.');
 return {before,after,delta};
}

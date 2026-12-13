// Adaptation des fonctions autonomes PRESENCE machine.ts / fusion.ts.
// Les distances routières et tarifs sont des hypothèses saisies, jamais des données externes.
export const dimensions=['chronos','atlas','memoria','logos'] as const;
export type Dimension=typeof dimensions[number];
export const fusionModes:Record<string,string>={C:'Chronos',A:'Atlas',M:'Memoria',L:'Logos',CA:'Temps + Espace',CM:'Temps + Mémoire',CL:'Temps + Calcul',AM:'Espace + Mémoire',AL:'Espace + Calcul',ML:'Mémoire + Calcul',CAM:'Temps + Espace + Mémoire',CAL:'Temps + Espace + Calcul',CML:'Temps + Mémoire + Calcul',AML:'Espace + Mémoire + Calcul',CAML:'Univers'};
export function fusionKey(active:readonly Dimension[]){return dimensions.filter(d=>active.includes(d)).map(d=>({chronos:'C',atlas:'A',memoria:'M',logos:'L'})[d]).join('')}
export function estimateService(input:{fee:number;hours:number;km:number;rate:number;speed:number}){
 const {fee,hours,km,rate,speed}=input;
 if(![fee,hours,km,rate,speed].every(Number.isFinite)||fee<0||hours<=0||km<0||rate<0||speed<=0)throw Error('Renseignez des valeurs positives ou nulles, une durée et une vitesse strictement positives.');
 const travelCost=Math.round(km*rate*100)/100,total=Math.round((fee+travelCost)*100)/100,travelHours=km/speed;
 if(![travelCost,total,travelHours,fee/hours].every(Number.isFinite))throw Error('Valeurs hors limites.');
 return {travelCost,total,travelHours,hourly:fee/hours,occupiedHours:hours+travelHours};
}
export function haversineKm(lat1:number,lon1:number,lat2:number,lon2:number){
 if(![lat1,lon1,lat2,lon2].every(Number.isFinite)||Math.abs(lat1)>90||Math.abs(lat2)>90||Math.abs(lon1)>180||Math.abs(lon2)>180)throw Error('Coordonnées invalides.');
 const rad=Math.PI/180,dLat=(lat2-lat1)*rad,dLon=(lon2-lon1)*rad;
 const a=Math.max(0,Math.min(1,Math.sin(dLat/2)**2+Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin(dLon/2)**2));
 return 6371.0088*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

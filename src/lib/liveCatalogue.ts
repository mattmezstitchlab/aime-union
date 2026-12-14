// One catalogue for the public universes and the private LIVE representations.
export const LIVE_INSTRUMENTS=[
 {id:'conductor',name:'TIME',title:'Conducteur du jour',description:'Moments, horaires, prochain rendez-vous et chevauchements.'},
 {id:'team',name:'TEAM',title:'Personnes & missions',description:'Responsabilités et consignes privées liées à chaque moment.'},
 {id:'music',name:'PLAYLIST',title:'Conducteur musical',description:'Morceaux, durées et consignes privées liés aux moments réels.'},
 {id:'tracks',name:'TRACK',title:'Timeline multipiste',description:'Lire les mêmes moments par mission, personne ou espace.'},
 {id:'room',name:'ROOM',title:'Plan spatial',description:'Zones, tables, scènes, capacités et moments associés.'},
 {id:'offline',name:'OFFLINE',title:'Pack Jour J',description:'Télécharger une copie autonome chiffrée, en lecture seule.'},
 {id:'health',name:'HEALTH',title:'Cohérence des données',description:'Contrôles des liens, durées et versions de l’espace privé.'},
 {id:'access',name:'ACCESS',title:'Programme individuel',description:'Partager une sélection de moments via le pilote Relations activé.'}
] as const;
export type LiveInstrument=typeof LIVE_INSTRUMENTS[number]['id'];
export function liveInstrument(v:string|null):LiveInstrument{return LIVE_INSTRUMENTS.some(i=>i.id===v)?v as LiveInstrument:'conductor'}

// Actual private routes, not a separate demonstration application.
export const WORKSHOP_TOOLS=[
 {id:'spaces',label:'Mes espaces',path:'/espaces',description:'Créer et retrouver ses activités.',image:'/images/universes/personnalise.jpg'},
 {id:'site',label:'Ma vitrine',path:'/pro/mini-site',description:'Composer les blocs, personnaliser et enregistrer un brouillon privé.',image:'/images/universes/portefeuille.jpg'},
 {id:'time',label:'Mon agenda',path:'/agenda-personnel',description:'Gérer ses propres rendez-vous et échéances.',image:'/images/universes/evenement.jpg'},
 {id:'booking',label:'Booking',path:'/booking',description:'Gérer ses prestations, demandes et créneaux indicatifs.',image:'/images/universes/professionnel.jpg'},
 {id:'shop',label:'Shop',path:'/shop',description:'Tenir son registre privé de ressources, sans paiement en ligne.',image:'/images/universes/entreprise.jpg'},
 {id:'journal',label:'Journal',path:'/journal-studio',description:'Préparer et enregistrer ses articles privés.',image:'/images/universes/culture.jpg'},
 {id:'memoria',label:'MEMORIA',path:'/espaces',description:'Conserver ses récits, savoir-faire et souvenirs privés.',image:'/images/universes/culture.jpg'},
 {id:'wedding',label:'Atelier mariage',path:'/studio',description:'Organiser son mariage, ses invités, son programme et son budget.',image:'/images/universes/mariage.jpg'},
 {id:'relations',label:'Mes relations',path:'/relations',description:'Suivre les partages et les relations autorisées.',image:'/images/universes/professionnel.jpg'},
 {id:'one',label:'Studio ONE',path:'/plus',description:'Choisir une représentation native compatible de son agenda.',image:'/images/universes/artiste.jpg'}
] as const;
export type WorkshopTool=typeof WORKSHOP_TOOLS[number];
export function workshopPath(tool:WorkshopTool,spaceId?:number|null){
 return spaceId&&['time','booking','shop','site','relations'].includes(tool.id)?tool.path+'?space='+spaceId:tool.path;
}

const universeTools:Record<string,string[]>={mariage:['wedding','time','one'],professionnel:['site','booking','time','relations','shop'],portefeuille:['site','booking','journal','time'],artiste:['site','booking','time','shop','journal'],association:['site','time','relations','journal','shop'],culture:['site','journal','time','booking'],territoire:['site','journal','time'],entreprise:['site','booking','shop','relations','time'],tourisme:['site','booking','shop','time'],evenement:['site','booking','time','relations','shop'],personnel:['spaces','time','one'],personnalise:['spaces','site','time','one']};
export function relevantWorkshopTools(universe?:string,profession?:{family:string;id:string}){
 const ids=universeTools[universe||'']||['spaces','site','time','booking','shop','journal','one'];
 if(profession){const commerce=/Commerce|Artisanat|Immobilier/.test(profession.family)||['loueur','fleuriste','traiteur','decorateur','lieu','transporteur','reparateur'].includes(profession.id);const editorial=/Spectacle|Mémoire|Création/.test(profession.family)||universe==='artiste';return ['site','booking','time',...(commerce?['shop']:[]),'relations',...(editorial?['journal']:[])].map(id=>WORKSHOP_TOOLS.find(t=>t.id===id)).filter((t):t is WorkshopTool=>!!t);}
 return ids.map(id=>WORKSHOP_TOOLS.find(t=>t.id===id)).filter((t):t is WorkshopTool=>!!t);
}

/** Owner-selected extensions share the existing native instruments. Never infer permissions. */
export function workspaceTools(universe:string,profession:{family:string;id:string}|undefined,branding:Record<string,unknown>){
 const defaults=relevantWorkshopTools(universe,profession).filter(t=>t.id!=='spaces');
 const extra=Array.isArray(branding.toolLibrary)?branding.toolLibrary:[];
 return WORKSHOP_TOOLS.filter(t=>t.id!=='spaces'&&(t.id==='memoria'||defaults.some(d=>d.id===t.id)||(t.id!=='wedding'&&extra.includes(t.id))));
}

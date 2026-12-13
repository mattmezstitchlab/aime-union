// Actual private routes, not a separate demonstration application.
export const WORKSHOP_TOOLS=[
 {id:'spaces',label:'Mes espaces',path:'/espaces',description:'Créer et retrouver ses activités.',image:'/images/universes/personnalise.jpg'},
 {id:'site',label:'Ma vitrine',path:'/pro/mini-site',description:'Composer les blocs, personnaliser et enregistrer un brouillon privé.',image:'/images/universes/portefeuille.jpg'},
 {id:'time',label:'Mon agenda',path:'/agenda-personnel',description:'Gérer ses propres rendez-vous et échéances.',image:'/images/universes/evenement.jpg'},
 {id:'booking',label:'Booking',path:'/booking',description:'Gérer ses prestations, demandes et créneaux indicatifs.',image:'/images/universes/professionnel.jpg'},
 {id:'shop',label:'Shop',path:'/shop',description:'Tenir son registre privé de ressources, sans paiement en ligne.',image:'/images/universes/entreprise.jpg'},
 {id:'journal',label:'Journal',path:'/journal-studio',description:'Préparer et enregistrer ses articles privés.',image:'/images/universes/culture.jpg'},
 {id:'wedding',label:'Atelier mariage',path:'/studio',description:'Organiser son mariage, ses invités, son programme et son budget.',image:'/images/universes/mariage.jpg'},
 {id:'one',label:'Studio ONE',path:'/plus',description:'Choisir une représentation native compatible de son agenda.',image:'/images/universes/artiste.jpg'}
] as const;
export type WorkshopTool=typeof WORKSHOP_TOOLS[number];
export function workshopPath(tool:WorkshopTool,spaceId?:number|null){
 return spaceId&&['time','booking','shop'].includes(tool.id)?tool.path+'?space='+spaceId:tool.path;
}

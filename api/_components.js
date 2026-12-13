// One registry for existing universal renderer/inspector block kinds.
export const COMPONENTS=Object.freeze([
 {id:'hero',label:'Couverture',group:'Identité',description:'Titre, image, bouton et carte de profil.',pilot:true},
 {id:'intro',label:'Présentation',group:'Identité',description:'Présentation d’une activité ou d’un projet.',pilot:true},
 {id:'text',label:'Texte',group:'Contenus',description:'Titre et texte libre.',pilot:true},
 {id:'list',label:'Liste',group:'Contenus',description:'Prestations, projets, ressources et informations déclarées.',pilot:true},
 {id:'gallery',label:'Galerie',group:'Médias',description:'Sélection d’images et légendes.',pilot:true},
 {id:'agenda',label:'Agenda',group:'Temps',description:'Dates et horaires saisis manuellement, sans réservation.',pilot:true},
 {id:'faq',label:'Questions / réponses',group:'Contenus',description:'Questions et réponses dépliables.',pilot:true},
 {id:'video',label:'Vidéo',group:'Médias',description:'Vidéo ou lien dans l’aperçu privé ; non publiable dans le pilote.',pilot:false},
 {id:'contact',label:'Contact',group:'Relations',description:'Coordonnées choisies, sans envoi automatique.',pilot:true}
].map(c=>Object.freeze(c)));
export function getComponent(id){return COMPONENTS.find(c=>c.id===id)||null}
export function emptyComponent(id){
 if(!getComponent(id))throw Error('Composant inconnu.');
 if(id==='hero')return {type:id,eyebrow:'',title:'',subtitle:'',cta:'Découvrir'};
 if(['list','gallery','agenda','faq'].includes(id))return {type:id,title:'',items:[]};
 if(id==='video')return {type:id,title:'',body:'',url:''};
 if(id==='contact')return {type:id,title:'Contact',email:'',address:''};
 return {type:id,title:'',body:''};
}
// Variants are manually filled presentation blocks, not new engines or live data.
export const PRESETS=Object.freeze([
 {id:'profile',type:'hero',label:'Carte de présentation',universes:['professionnel','portefeuille','artiste','personnel'],profile:true},
 {id:'services',type:'list',label:'Prestations',universes:['professionnel','portefeuille','artiste','entreprise','tourisme']},
 {id:'projects',type:'list',label:'Projets et réalisations',universes:['portefeuille','professionnel','entreprise','association']},
 {id:'works',type:'gallery',label:'Œuvres et créations',universes:['artiste','portefeuille','culture']},
 {id:'programme',type:'agenda',label:'Programme et horaires',universes:['mariage','evenement','culture','association']},
 {id:'dates',type:'agenda',label:'Dates et rendez-vous',universes:['artiste','professionnel','personnel']},
 {id:'team',type:'list',label:'Équipe et intervenants',universes:['entreprise','evenement','association','personnel','mariage']},
 {id:'places',type:'gallery',label:'Lieux et découvertes',universes:['territoire','tourisme','culture','mariage']},
 {id:'resources',type:'list',label:'Ressources et équipements',universes:['association','territoire','entreprise']},
 {id:'documents',type:'list',label:'Références documentaires',universes:['entreprise','professionnel','association','personnel']},
 {id:'story',type:'text',label:'Histoire et parcours',universes:['mariage','artiste','portefeuille','personnel']},
 {id:'practical',type:'text',label:'Informations pratiques',universes:['mariage','tourisme','evenement','territoire']},
 {id:'faq',type:'faq',label:'Questions fréquentes',universes:[]},
 {id:'contact',type:'contact',label:'Nous contacter',universes:[]}
,
 {id:"products",label:"Produits et variantes",type:"list",universes:[]},
 {id:"booking-info",label:"Modalités de réservation",type:"list",universes:[]},
 {id:"access",label:"Accessibilité et langues",type:"list",universes:[]},
 {id:"trust",label:"Qualifications déclarées",type:"list",universes:[]},
 {id:"pricing",label:"Tarifs et formules",type:"list",universes:[]},
 {id:"opportunities",label:"Emplois et missions",type:"list",universes:[]},
 {id:"needs",label:"Besoins et recherches",type:"list",universes:[]},
 {id:"support",label:"Soutien et participation",type:"text",universes:[]},
 {id:"relations-info",label:"Modalités de suivi",type:"text",universes:[]},
 {id:"reviews",label:"Témoignages autorisés",type:"list",universes:[]},
 {id:"location",label:"Adresse et accès",type:"contact",universes:[]},
 {id:"media-video",label:"Vidéo",type:"video",universes:[]}
].map(p=>Object.freeze({...p,universes:Object.freeze(p.universes)})));
export function recommendedPresets(universe){
 return PRESETS.filter(p=>p.universes.length===0||p.universes.includes(universe));
}
export function createPreset(id){
 const p=PRESETS.find(x=>x.id===id);if(!p)throw Error('Modèle inconnu.');
 const block={...emptyComponent(p.type),title:p.label};
 if(p.profile){block.title='';block.profile={name:''};}
 return block;
}

export const INTENT_KINDS=[['seek','Je cherche'],['need','J’ai besoin d’aide'],['help','Je peux aider'],['offer','Je propose'],['talk','J’aimerais parler']] as const;
export type IntentKind=typeof INTENT_KINDS[number][0];
export const NEXUS_CAPABILITIES=[
 {id:'time',label:'Agenda et disponibilités',path:'/agenda-personnel?view=grid',words:['agenda','horaire','disponibilite','date','calendrier','rendez vous','temps']},
 {id:'booking',label:'Prestations et demandes',path:'/booking',words:['prestation','reservation','booking','devis','client','musicien','saxophoniste','photographe','artisan']},
 {id:'network',label:'Relations et collaboration',path:'/relations',words:['relation','collaboration','aide','parler','contact','equipe','remplacement']},
 {id:'resource',label:'Ressources et objets',path:'/shop',words:['objet','materiel','ressource','preter','louer','vendre','donner']},
 {id:'site',label:'Vitrine et communication',path:'/pro/mini-site',words:['site','vitrine','portfolio','communication','photo']},
 {id:'space',label:'Mes espaces',path:'/espaces',words:['espace','univers','projet','activite']},
 {id:'profession',label:'Catalogue des métiers',path:'/metiers',words:['metier','professionnel','saxophoniste','musicien','photographe','artisan','emploi']},
 {id:'journal',label:'Journal de création',path:'/journal-studio',words:['article','journal','ecrire','publication']}
] as const;
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function intentRoutes(input:string,kind:IntentKind){
 const q=' '+normalize(input)+' ';if(!q.trim())return [];
 const ranked=NEXUS_CAPABILITIES.map(c=>({capability:c,score:c.words.reduce((n,w)=>n+Number(q.includes(' '+w+' ')),0)})).filter(c=>c.score>0).sort((a,b)=>b.score-a.score);
 if(ranked.length)return ranked.slice(0,4).map(r=>r.capability);
 return NEXUS_CAPABILITIES.filter(c=>c.id===(kind==='offer'?'booking':kind==='seek'?'profession':kind==='talk'||kind==='help'||kind==='need'?'network':'space'));
}

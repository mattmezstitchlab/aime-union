// Build-time evidence only. Never report live service health from this registry.
export const EVIDENCE={application:49051559346,sql:49051032133,auth:49050755834,commit:'a2c5017a57ed606c614fb54d809a71e3113320cf'} as const;
export type Stage='preview'|'lab'|'demo'|'planned';
export type Module={id:string;name:string;stage:Stage;dependencies:string[];proof:'application'|'sql'|'auth'|null;summary:string;gate:string;route?:string};
export const MODULES:Module[]=[
 {id:'design',name:'DESIGN',stage:'preview',dependencies:[],proof:'application',summary:'12 univers et 46 métiers référencés.',gate:'Recette visuelle et accessibilité navigateur.',route:'/metiers'},
 {id:'trust',name:'TRUST',stage:'lab',dependencies:[],proof:'sql',summary:'Isolation des comptes et permissions sur base jetable.',gate:'Réconciliation des migrations hébergées et contrôle des accès.'},
 {id:'auth',name:'AUTH',stage:'lab',dependencies:['trust'],proof:'auth',summary:'Sessions Supabase locales et frontière HTTP testées.',gate:'Recette sur environnement hébergé isolé.'},
 {id:'engine',name:'ENGINE',stage:'lab',dependencies:['trust'],proof:'sql',summary:'Accords collectifs et conflits de capacité.',gate:'API hébergée unique et protections transactionnelles.'},
 {id:'booking',name:'BOOKING',stage:'preview',dependencies:['auth'],proof:'application',summary:'Prestations et agenda privé ; ajout non atomique.',gate:'Réservation client et exclusion atomique.',route:'/booking'},
 {id:'causality',name:'CAUSALITY',stage:'preview',dependencies:['auth','design'],proof:'application',summary:'Références de vitrine privées et vocabulaire hérité.',gate:'Consentement public, propagation temps réel.',route:'/pro/mini-site'},
 {id:'history',name:'HISTORY',stage:'preview',dependencies:['causality'],proof:'application',summary:'Dix révisions de brouillons privés.',gate:'Historique contractuel durable et validation navigateur.',route:'/pro/mini-site'},
 {id:'shop',name:'SHOP',stage:'preview',dependencies:['auth'],proof:'application',summary:'Registre privé de ressources multi-usages.',gate:'Intégration stock et publication sécurisée.',route:'/shop'},
 {id:'stock',name:'STOCK',stage:'lab',dependencies:['trust'],proof:'sql',summary:'Capacité physique partagée, vente et location concurrentes.',gate:'Rattachement au catalogue réel et cycle de vie.'},
 {id:'pay',name:'PAY',stage:'lab',dependencies:['trust'],proof:'sql',summary:'Obligations, captures et remboursements synthétiques.',gate:'PSP, webhooks vérifiés, rapprochement et facturation.'},
 {id:'sync',name:'SYNC',stage:'lab',dependencies:['engine','auth'],proof:'auth',summary:'Client typé et engagements validés en recette locale ; accès réel fermé.',gate:'Connecter les comptes et commandes réellement autorisés.',route:'/booking'},
 {id:'connect',name:'CONNECT',stage:'lab',dependencies:['engine','stock','pay'],proof:'sql',summary:'Confirmation et annulation multi-moteurs atomiques.',gate:'Frontière unique de commande, tests concurrents intégrés.'},
 {id:'relation',name:'RELATION',stage:'lab',dependencies:['trust','auth'],proof:'auth',summary:'Partage ciblé et consentement multi-comptes en recette locale ; accès hébergé non ouvert.',gate:'Transport hébergé et autorisations réelles.',route:'/relations'},
 {id:'foundation',name:'FOUNDATION',stage:'lab',dependencies:['trust'],proof:'sql',summary:'Restauration native PostgreSQL et reproduction des politiques propriétaires.',gate:'Sauvegarde hébergée complète, Auth et Storage.'},
 {id:'publish',name:'PUBLISH',stage:'preview',dependencies:['causality','history','foundation'],proof:'application',summary:'Projection publique explicite par version, pilote fermé.',gate:'Recette réelle et activation ciblée.',route:'/pro/mini-site'},
 {id:'release',name:'RELEASE',stage:'planned',dependencies:['design','booking','history','shop','sync','connect','relation','publish'],proof:null,summary:'Mise en production progressive.',gate:'Toutes les portes hébergées et métier doivent être validées.'}
];
export const STAGES:Record<Stage,string>={preview:'Code preview',lab:'Recette isolée',demo:'Non activé',planned:'À construire'};
export function dependencyClosure(id:string,modules:readonly Module[]=MODULES):string[]{
 const byId=new Map(modules.map(m=>[m.id,m])),visited=new Set<string>(),active=new Set<string>();
 const visit=(key:string)=>{if(active.has(key))throw Error('Cycle de dépendances');if(visited.has(key))return;const m=byId.get(key);if(!m)throw Error('Dépendance inconnue');active.add(key);m.dependencies.forEach(visit);active.delete(key);visited.add(key);};
 visit(id);return [...visited].filter(x=>x!==id);
}
export function readiness(modules:readonly Module[]=MODULES){
 return {total:modules.length,preview:modules.filter(m=>m.stage==='preview').length,lab:modules.filter(m=>m.stage==='lab').length,demo:modules.filter(m=>m.stage==='demo').length,planned:modules.filter(m=>m.stage==='planned').length,productionVerified:0};
}

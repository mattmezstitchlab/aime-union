import type {UniversalBlock} from '../components/UniversalSite';
import type {VitrineProfile} from './vitrineProfiles';
import {PROFESSIONS} from './professionRegistry.ts';
export const PROFESSION_EXAMPLES:Record<string,string[][]> = {
  "musicien": [
    [
      "Écho Live",
      "Saxophone alto, musique live et événementiel.",
      "Une prestation construite autour des moments : accueil, cocktail et soirée. Le répertoire, l’amplification et les transitions sont préparés avec l’organisateur."
    ],
    [
      "Cocktail live",
      "60–90 min",
      "Une ambiance instrumentale adaptée au lieu."
    ],
    [
      "Concert privé",
      "Sur devis",
      "Un format préparé avec l’organisateur."
    ],
    [
      "Atelier musical",
      "45 min",
      "Une découverte de l’instrument et de l’improvisation."
    ]
  ],
  "photographe": [
    [
      "Studio Lumière",
      "Reportage, portraits et photographie événementielle.",
      "Préparer les moments clés, repérer la lumière et construire une galerie qui raconte l’événement. Les délais et droits d’utilisation sont définis avant la mission."
    ],
    [
      "Reportage",
      "4 h",
      "Couverture des moments convenus et sélection des images."
    ],
    [
      "Portrait",
      "1 h",
      "Séance et choix des portraits."
    ],
    [
      "Galerie événementielle",
      "Sur devis",
      "Une collection éditée et livrée selon accord."
    ]
  ],
  "coiffeur": [
    [
      "Atelier Miroir",
      "Coiffure et conseil personnalisé.",
      "Chaque rendez-vous débute par une consultation sur les attentes, l’entretien et les habitudes. Les techniques et la durée sont adaptées à la chevelure."
    ],
    [
      "Coupe",
      "45 min",
      "Consultation, coupe et finition."
    ],
    [
      "Coiffage",
      "30 min",
      "Mise en forme selon le style choisi."
    ],
    [
      "Consultation",
      "15 min",
      "Échange sur les envies et la faisabilité."
    ]
  ],
  "menuisier": [
    [
      "Atelier Grain",
      "Menuiserie, matières et fabrication.",
      "Du relevé de mesures au choix de l’essence, chaque projet est préparé avant fabrication. Les étapes, finitions et conditions de pose sont définies ensemble."
    ],
    [
      "Mesures",
      "Sur rendez-vous",
      "Relevé et étude des contraintes."
    ],
    [
      "Fabrication",
      "Sur devis",
      "Conception et fabrication sur mesure."
    ],
    [
      "Pose",
      "Sur devis",
      "Installation et conseils d’entretien."
    ]
  ],
  "designer": [
    [
      "Studio Ligne",
      "Recherche UX, interfaces et design system.",
      "Une démarche structurée autour des usages, de la lisibilité et des objectifs. Les prototypes permettent de discuter les choix avant la mise en œuvre."
    ],
    [
      "Audit UX",
      "Sur devis",
      "Analyse des parcours et priorisation des améliorations."
    ],
    [
      "Prototype",
      "Sur devis",
      "Maquette interactive et scénarios d’usage."
    ],
    [
      "Design system",
      "Sur devis",
      "Composants, règles et documentation."
    ]
  ],
  "traiteur": [
    [
      "Table Commune",
      "Cuisine de réception et menus de saison.",
      "Construire un repas selon le nombre de convives, les préférences et la logistique du lieu. Les allergènes et les conditions de conservation sont à confirmer pour chaque menu."
    ],
    [
      "Cocktail",
      "Sur devis",
      "Bouchées et service adaptés à la jauge."
    ],
    [
      "Dîner",
      "Sur devis",
      "Menu et service définis avec l’organisateur."
    ],
    [
      "Brunch",
      "Sur devis",
      "Une formule conviviale pour le lendemain."
    ]
  ],
  "formateur": [
    [
      "Atelier Passage",
      "Formation et transmission de savoir-faire.",
      "Les sessions partent d’objectifs clairs, avec une mise en pratique et une restitution. Le niveau et les adaptations sont définis avant l’inscription."
    ],
    [
      "Découverte",
      "1 h",
      "Présentation et premier exercice."
    ],
    [
      "Cours",
      "2 h",
      "Progression guidée avec supports."
    ],
    [
      "Atelier",
      "3 h",
      "Mise en pratique et retour collectif."
    ]
  ],
  "agent-immobilier": [
    [
      "Maison Ligne",
      "Immobilier et accompagnement de projet.",
      "Un accompagnement de la découverte du besoin à la visite. Les annonces, caractéristiques et diagnostics doivent être vérifiés avant publication."
    ],
    [
      "Estimation",
      "Sur rendez-vous",
      "Échange sur le bien et les informations nécessaires."
    ],
    [
      "Visite",
      "Sur rendez-vous",
      "Découverte du bien et questions."
    ],
    [
      "Accompagnement",
      "Sur devis",
      "Suivi des étapes et documents."
    ]
  ]
};
export function professionExample(id:string,cover:string):{title:string;blocks:UniversalBlock[]}|null{
 const p=PROFESSION_EXAMPLES[id];if(!p)return null;
 const [[name,role,body],...offers]=p;
 const profile:VitrineProfile={name,role,description:body.split('. ')[0]+'.'};
 return {title:name,blocks:[{type:'hero',title:name,subtitle:role,image:cover,eyebrow:'Vitrine de métier · Exemple',cta:'Découvrir',profile},
 {type:'intro',layout:'editorial',title:'Notre approche',body},
 {type:'list',layout:'editorial',title:'Les prestations',items:offers.map(([title,meta,body])=>({title,meta,body}))},
 {type:'gallery',title:'Univers visuel',items:[{title:'Image d’ambiance',image:cover,body:'Illustration du domaine d’activité, pas une réalisation attestée.'}]},
 {type:'contact',layout:'editorial',title:'Préparer un rendez-vous',body:'Choisissez une prestation pour explorer le parcours. Aucune disponibilité, demande ou réservation réelle.',items:offers.map(([title])=>({title})),image:cover}]};
}

/** All registry entries have a transparent scaffold; only the eight editorial examples are bespoke. */
export function professionTemplate(id:string,cover:string):{title:string;blocks:UniversalBlock[]}|null{
 const p=PROFESSIONS.find(p=>p.id===id);if(!p)return null;
 const detailed=professionExample(id,cover);if(detailed){return {...detailed,blocks:[...detailed.blocks.slice(0,-1),{type:'list',layout:'editorial',title:'Informations pratiques',items:p.fields.map(title=>({title,body:'À renseigner par le professionnel avant publication.'}))},detailed.blocks[detailed.blocks.length-1]]};}
 return {title:p.label,blocks:[{type:'hero',title:p.label,subtitle:p.family,image:cover,eyebrow:'Modèle de vitrine · À personnaliser',cta:'Découvrir',profile:{name:'Votre nom',role:p.label,description:'Votre présentation, à personnaliser.'}},{type:'intro',layout:'editorial',title:'Votre savoir-faire',body:'Présentez votre parcours, votre méthode et votre activité. Ce modèle est à personnaliser avant toute publication : aucune identité professionnelle, réalisation ni qualification n’est affirmée.'},{type:'list',layout:'editorial',title:'Prestations',items:p.offers.map(title=>({title,meta:'À préciser',body:'Décrivez le contenu, les modalités, la durée et les conditions de cette prestation.'}))},{type:'list',layout:'editorial',title:'Informations pratiques',items:p.fields.map(title=>({title,body:'À renseigner par le professionnel avant publication.'}))},{type:'gallery',title:'Univers visuel',items:[{title:'Image d’ambiance',image:cover,body:'Illustration de la famille d’activité. À remplacer par vos propres médias.'}]},{type:'contact',layout:'editorial',title:'Préparer un rendez-vous',body:'Démonstration sans envoi ni réservation réelle.',items:p.offers.map(title=>({title})),image:cover}]};
}

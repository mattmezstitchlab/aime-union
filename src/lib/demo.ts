/**
 * Mode démonstration autonome.
 *
 * Le site doit pouvoir s’afficher et présenter tous ses univers même lorsqu’aucune
 * base de production n’est encore configurée. Toutes les données de ce fichier
 * sont FICTIVES et clairement identifiées comme telles.
 *
 * Aucune donnée réelle, aucun secret, aucune donnée personnelle.
 */
import type { PublicBundle } from './types';

export const DEMO_MODE = {
  active: true,
  label: 'Mode démonstration',
  notice:
    'Données fictives de démonstration — aucun compte réel, aucune donnée personnelle collectée. Les formulaires de cette démonstration ne transmettent rien.',
  disabledServices: [
    'Réponses RSVP (base de données)',
    'Livre d’or et messages',
    'Aucun accès à un espace personnel depuis la démonstration',
    'Envoi d’e-mails (aucun service SMTP connecté)',
    'Paiements et marketplace (hors périmètre)',
  ],
};

const blocks: {key:string;label:string;content:Record<string,unknown>}[] = [
  {key:'hero',label:'Couverture',content:{kicker:'Mariage de démonstration',title:'Camille & Étienne',subtitle:'19 juin 2027 · Annecy',image:'/images/hero.jpg',cta:'Découvrir',secondary_cta:'Le programme',overlay:38}},
  {key:'intro',label:'Accueil',content:{eyebrow:'Bienvenue',title:'Un oui, entourés de vous.',body:'Nous avons imaginé une journée à notre image : un jardin, une grande table, de la musique et surtout vous, nos proches. Retrouvez ici le déroulé de la fête, les informations pour préparer votre venue et les petits détails qui feront de ce moment un souvenir commun. Nous avons hâte de partager ce chapitre avec vous.',image:'/images/ceremony.jpg',signature:'Camille & Étienne'}},
  {key:'countdown',label:'Compte à rebours',content:{title:'Nous nous marions dans',note:'Avant de nous retrouver pour une journée inoubliable.'}},
  {key:'story',label:'Histoire',content:{title:'Une histoire à deux',body:'Dans ce récit fictif, Camille et Étienne se rencontrent lors d’un atelier photo. De petites escapades en grands projets, ils choisissent de célébrer leur histoire avec leurs proches.',milestones:[{date:'2019',title:'La rencontre',text:'Un atelier de photographie, une conversation qui se prolonge.'},{date:'2023',title:'Une maison à deux',text:'Un nouveau chapitre, des projets communs.'},{date:'2026',title:'La demande',text:'Un soir au bord du lac, une promesse pour la suite.'}]}},
  {key:'gallery',label:'Galerie',content:{title:'Quelques inspirations',images:[{url:'/images/gallery-1.jpg',caption:'Les premiers instants'},{url:'/images/gallery-3.jpg',caption:'Les détails qui comptent'},{url:'/images/gallery-4.jpg',caption:'La lumière du soir'},{url:'/images/venue.jpg',caption:'Inspiration pour le domaine'},{url:'/images/table.jpg',caption:'Une grande table pour se retrouver'},{url:'/images/flowers.jpg',caption:'Des fleurs de saison'}]}},
  {key:'schedule',label:'Programme',content:{title:'Le déroulé de la journée',note:'Programme fictif'}},
  {key:'practical',label:'Informations pratiques',content:{title:'Préparer votre venue',blocks:[{icon:'car',title:'Transport',text:'Dans ce scénario, arrivée des invités à 14 h 45 et stationnement prévu à proximité du jardin. L’adresse exacte est fictive.'},{icon:'bed',title:'Hébergement',text:'Prévoir une nuit à proximité du lieu. Dans un véritable mariage, les hébergements conseillés et les liens seraient indiqués ici.'},{icon:'utensils',title:'Repas',text:'Un dîner convivial, une option végétarienne et un menu enfant sont prévus dans cet exemple.'},{icon:'shirt',title:'Tenue',text:'Chic et confortable, avec une veste pour la soirée en extérieur.'},{icon:'heart',title:'Enfants',text:'Les petits invités sont les bienvenus. Prévoir un espace calme pour les pauses.'},{icon:'bus',title:'Retour',text:'Exemple de navette de retour à organiser avec les mariés.'}]}},
  {key:'rsvp',label:'Réponse',content:{title:'Serez-vous avec nous ?',body:'Merci de nous indiquer votre présence avant le 15 avril. Choisissez votre menu et essayez le parcours de réponse, sans transmettre de données.',deadline:'2027-04-15'}},
  {key:'faq',label:'FAQ',content:{title:'Vos questions'}},
  {key:'registry',label:'Liste de mariage',content:{title:'Votre présence est notre cadeau',body:'Si vous souhaitez participer à nos prochaines aventures, voici quelques idées imaginaires. Aucun cadeau ni paiement ne peut être envoyé depuis cet exemple.',items:[{label:'Un week-end à deux'},{label:'Un album de souvenirs'},{label:'Une expérience musicale'}]}},
  {key:'guestbook',label:'Livre d’or',content:{title:'Un mot pour les mariés',body:'Quelques mots de nos proches pour prolonger la fête et garder la mémoire de cette journée.'}},
  {key:'contact',label:'Contact',content:{title:'Restons en lien',body:'Pour toute question sur la fête, les mariés peuvent centraliser les informations ici. Les coordonnées ci-dessous sont volontairement non joignables.',email:'Non communiqué · exemple',phone:'Non communiqué · exemple',address:'Annecy · lieu fictif'}}
];

export const DEMO_PUBLIC_BUNDLE: PublicBundle = {
  wedding: {
    id: 0,
    user_id: 'demo',
    slug: 'demonstration',
    partner_a: 'Camille',
    partner_b: 'Étienne',
    title: 'Camille & Étienne',
    wedding_date: '2027-06-19T13:30:00Z',
    venue: 'Domaine de la Verrerie',
    address: 'Adresse fictive — ne pas utiliser pour un trajet',
    city: 'Annecy',
    theme: 'noir',
    accent: '#0a0a0a',
    display_font: null,
    body_font: null,
    hero_image: '/images/universes/mariage.jpg',
    published: true,
    rsvp_deadline: '2027-04-15',
    created_at: '2026-01-01T00:00:00Z',
  },
  sections: blocks.map((block, index) => ({
    id: index + 1,
    wedding_id: 0,
    section_key: block.key,
    label: block.label,
    enabled: true,
    sort_order: index + 1,
    content: block.content,
  })),
  schedule: [
  {
    "id": 1,
    "wedding_id": 0,
    "start_time": "14:45",
    "end_time": "15:30",
    "title": "Accueil des invités",
    "description": "Un rafraîchissement et le temps de retrouver les proches.",
    "location": "Cour du domaine",
    "category": "Accueil",
    "sort_order": 1
  },
  {
    "id": 2,
    "wedding_id": 0,
    "start_time": "15:30",
    "end_time": "16:00",
    "title": "Cérémonie",
    "description": "Échange des vœux et lecture des proches.",
    "location": "Jardin",
    "category": "Cérémonie",
    "sort_order": 2
  },
  {
    "id": 3,
    "wedding_id": 0,
    "start_time": "16:00",
    "end_time": "17:00",
    "title": "Photos et félicitations",
    "description": "Portraits de groupe et moments libres.",
    "location": "Parc",
    "category": "Photos",
    "sort_order": 3
  },
  {
    "id": 4,
    "wedding_id": 0,
    "start_time": "17:00",
    "end_time": "19:30",
    "title": "Cocktail",
    "description": "Musique live, boissons et petites bouchées.",
    "location": "Terrasse",
    "category": "Cocktail",
    "sort_order": 4
  },
  {
    "id": 5,
    "wedding_id": 0,
    "start_time": "19:30",
    "end_time": "20:00",
    "title": "Installation à table",
    "description": "Chacun retrouve sa table et découvre le menu.",
    "location": "Grande cour",
    "category": "Dîner",
    "sort_order": 5
  },
  {
    "id": 6,
    "wedding_id": 0,
    "start_time": "20:00",
    "end_time": "22:00",
    "title": "Dîner & discours",
    "description": "Repas, mots des proches et surprises.",
    "location": "Grande cour",
    "category": "Dîner",
    "sort_order": 6
  },
  {
    "id": 7,
    "wedding_id": 0,
    "start_time": "22:00",
    "end_time": "22:30",
    "title": "Dessert",
    "description": "Un moment gourmand avant l’ouverture de bal.",
    "location": "Grande cour",
    "category": "Dessert",
    "sort_order": 7
  },
  {
    "id": 8,
    "wedding_id": 0,
    "start_time": "22:30",
    "end_time": "00:00",
    "title": "Ouverture de bal & soirée",
    "description": "Danse et musique pour prolonger la fête.",
    "location": "Piste",
    "category": "Soirée",
    "sort_order": 8
  }
],
  faqs: [
    { id: 1, wedding_id: 0, question: 'Le mariage a-t-il lieu en extérieur ?', answer: 'La cérémonie est en plein air, le cocktail et le dîner sous la grande cour couverte.', sort_order: 1 },
    {id:2,wedding_id:0,question:'Comment confirmer ma présence ?',answer:'Dans un mariage publié, le lien personnel permet de répondre. Ici, aucun envoi réel.',sort_order:2},
    {id:3,wedding_id:0,question:'Puis-je signaler une préférence alimentaire ?',answer:'Le formulaire prévu permet de préciser les besoins alimentaires ; cet exemple ne collecte aucune donnée.',sort_order:3},
  ],
  stats: { invited: 0, accepted: 0, declined: 0, pending: 0, people: 0 },
  invite: null,
};

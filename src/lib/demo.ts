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
  {key:'intro',label:'Accueil',content:{eyebrow:'Bienvenue',title:'Un oui, entourés de vous.',body:'Une journée pour célébrer ensemble. Ce mariage est entièrement fictif.',image:'/images/ceremony.jpg',signature:'Camille & Étienne'}},
  {key:'countdown',label:'Compte à rebours',content:{title:'Nous nous marions dans',note:'Date fictive de démonstration'}},
  {key:'story',label:'Histoire',content:{title:'Une histoire à deux',body:'Dans ce récit fictif, Camille et Étienne se rencontrent lors d’un atelier photo. De petites escapades en grands projets, ils choisissent de célébrer leur histoire avec leurs proches.',milestones:[{date:'2019',title:'La rencontre',text:'Un atelier de photographie, une conversation qui se prolonge.'},{date:'2023',title:'Une maison à deux',text:'Un nouveau chapitre, des projets communs.'},{date:'2026',title:'La demande',text:'Un soir au bord du lac, une promesse pour la suite.'}]}},
  {key:'gallery',label:'Galerie',content:{title:'Quelques inspirations',images:[{url:'/images/gallery-1.jpg',caption:'La lumière'},{url:'/images/gallery-3.jpg',caption:'Les détails'},{url:'/images/gallery-4.jpg',caption:'Le partage'}]}},
  {key:'schedule',label:'Programme',content:{title:'Le déroulé de la journée',note:'Programme fictif'}},
  {key:'practical',label:'Informations pratiques',content:{title:'Préparer votre venue',blocks:[{icon:'car',title:'Transport',text:'Les accès seront précisés par les mariés.'},{icon:'bed',title:'Hébergement',text:'Exemple de rubrique pour les logements.'},{icon:'utensils',title:'Repas',text:'Les préférences sont recueillies lors de la réponse.'}]}},
  {key:'rsvp',label:'Réponse',content:{title:'Serez-vous avec nous ?',body:'Formulaire présenté à titre de démonstration.',deadline:'2027-04-15'}},
  {key:'faq',label:'FAQ',content:{title:'Vos questions'}},
  {key:'registry',label:'Liste de mariage',content:{title:'Votre présence est notre cadeau',body:'Exemple de liste, aucun paiement.',items:[]}},
  {key:'guestbook',label:'Livre d’or',content:{title:'Un mot pour les mariés',body:'« Que cette journée soit le début de mille beaux souvenirs. » — Message fictif de démonstration, aucun enregistrement.'}},
  {key:'contact',label:'Contact',content:{title:'Restons en lien',email:'',phone:'',address:'Annecy · lieu fictif'}}
];

export const DEMO_PUBLIC_BUNDLE: PublicBundle = {
  wedding: {
    id: 0,
    user_id: 'demo',
    slug: 'demonstration',
    partner_a: 'Camille',
    partner_b: 'Étienne',
    title: 'Camille & Étienne',
    wedding_date: '2027-06-19T15:00:00Z',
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
    { id: 1, wedding_id: 0, start_time: '15 h 30', end_time: '16 h 00', title: 'Cérémonie civile', description: null, location: 'Jardin du domaine', category: 'Cérémonie', sort_order: 1 },
    { id: 2, wedding_id: 0, start_time: '17 h 00', end_time: '20 h 00', title: 'Cocktail', description: null, location: 'Terrasse sud', category: 'Cocktail', sort_order: 2 },
    { id: 3, wedding_id: 0, start_time: '20 h 00', end_time: '00 h 00', title: 'Dîner', description: null, location: 'La grande cour', category: 'Dîner', sort_order: 3 },
  ],
  faqs: [
    { id: 1, wedding_id: 0, question: 'Le mariage a-t-il lieu en extérieur ?', answer: 'La cérémonie est en plein air, le cocktail et le dîner sous la grande cour couverte.', sort_order: 1 },
    {id:2,wedding_id:0,question:'Comment confirmer ma présence ?',answer:'Dans un mariage publié, le lien personnel permet de répondre. Ici, aucun envoi réel.',sort_order:2},
    {id:3,wedding_id:0,question:'Puis-je signaler une préférence alimentaire ?',answer:'Le formulaire prévu permet de préciser les besoins alimentaires ; cet exemple ne collecte aucune donnée.',sort_order:3},
  ],
  stats: { invited: 0, accepted: 0, declined: 0, pending: 0, people: 0 },
  invite: null,
};

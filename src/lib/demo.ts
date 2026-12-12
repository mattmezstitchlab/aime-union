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
    'Données fictives de démonstration — aucun compte réel, aucune donnée personnelle. Les services connectés (RSVP, messages, espace de travail) sont désactivés tant qu’aucune base de production n’est configurée.',
  disabledServices: [
    'Réponses RSVP (base de données)',
    'Livre d’or et messages',
    'Espaces de travail et permissions',
    'Envoi d’e-mails (aucun service SMTP connecté)',
    'Paiements et marketplace (hors périmètre)',
  ],
};

const blocks = [
  {
    type: 'hero',
    eyebrow: 'Démonstration',
    title: 'Camille & Étienne',
    subtitle: '19 juin 2027 · Domaine de la Verrerie, Annecy',
    cta: 'Découvrir',
  },
  {
    type: 'intro',
    title: 'Un oui, entourés de vous.',
    body: 'Données de démonstration : elles illustrent le rendu du mini-site sans aucune donnée réelle.',
  },
  {
    type: 'list',
    title: 'Le déroulé',
    items: [
      { title: 'Cérémonie civile', meta: '15 h 30' },
      { title: 'Cocktail', meta: '17 h 00' },
      { title: 'Dîner', meta: '20 h 00' },
    ],
  },
  {
    type: 'contact',
    title: 'Une question ?',
    email: 'demo@exemple.invalid',
    address: 'Domaine de la Verrerie, Annecy',
  },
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
    address: '12 chemin des Verreries',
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
    section_key: ['hero', 'intro', 'schedule', 'contact'][index] || 'text',
    label: 'Démonstration',
    enabled: true,
    sort_order: index + 1,
    content: block,
  })),
  schedule: [
    { id: 1, wedding_id: 0, start_time: '15 h 30', end_time: '16 h 00', title: 'Cérémonie civile', description: null, location: 'Jardin du domaine', category: 'Cérémonie', sort_order: 1 },
    { id: 2, wedding_id: 0, start_time: '17 h 00', end_time: '20 h 00', title: 'Cocktail', description: null, location: 'Terrasse sud', category: 'Cocktail', sort_order: 2 },
    { id: 3, wedding_id: 0, start_time: '20 h 00', end_time: '00 h 00', title: 'Dîner', description: null, location: 'La grande cour', category: 'Dîner', sort_order: 3 },
  ],
  faqs: [
    { id: 1, wedding_id: 0, question: 'Le mariage a-t-il lieu en extérieur ?', answer: 'La cérémonie est en plein air, le cocktail et le dîner sous la grande cour couverte.', sort_order: 1 },
  ],
  stats: { invited: 0, accepted: 0, declined: 0, pending: 0, people: 0 },
  invite: null,
};

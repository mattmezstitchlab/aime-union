import one from '../aime-one/modeles.js';

/**
 * Catalogue des univers — source de vérité serveur.
 *
 * Un univers est une CONFIGURATION de l’atelier universel :
 * instruments activés, sections proposées, vocabulaire métier, identité.
 * Aucun univers n’est une application dupliquée : tous partagent le même moteur.
 *
 * status :
 *  - 'operational' : univers livré, utilisable en production
 *  - 'preview'     : configuration préparée, instruments partiellement livrés
 */
export const UNIVERSES = [
  {
    id: 'professionnel',
    label: 'Professionnel',
    labelEn: 'Professional',
    cover: '/images/universes/professionnel.jpg',
    signature: 'Votre métier, vos espaces.',
    summary:
      'L’atelier des professionnels : clients, missions, agenda, services, documents, collaborations et vitrine.',
    status: 'operational',
    accent: '#0a0a0a',
    instruments: [
      'editor',
      'mini-site',
      'themes',
      'agenda',
      'projects',
      'documents',
      'messages',
      'relations',
      'publication',
      'media',
    ],
    sections: [
      { key: 'hero', label: 'Couverture' },
      { key: 'intro', label: 'Présentation' },
      { key: 'services', label: 'Services' },
      { key: 'agenda', label: 'Agenda' },
      { key: 'contact', label: 'Contact' },
    ],
    vocabulary: {
      project: 'Client',
      mission: 'Mission',
      attendee: 'Contact',
      publication: 'Publication',
      relation: 'Collaborateur',
      workspace: 'Espace',
    },
  },
  {
    id: 'mariage',
    cover: '/images/universes/mariage.jpg',
    label: 'Mariage',
    labelEn: 'Wedding',
    signature: 'Tout commence par un oui.',
    summary:
      'L’atelier de mariage : mini-site, RSVP, invités, plan de table, programme, budget, prestataires, Jour J.',
    status: 'operational',
    accent: '#0a0a0a',
    instruments: [
      'editor',
      'mini-site',
      'themes',
      'collections',
      'attendees',
      'rsvp',
      'seating',
      'schedule',
      'budget',
      'tasks',
      'moodboard',
      'communication',
      'messages',
      'publication',
      'media',
    ],
    sections: [
      { key: 'hero', label: 'Couverture' },
      { key: 'intro', label: 'Mot d’accueil' },
      { key: 'countdown', label: 'Compte à rebours' },
      { key: 'story', label: 'Notre histoire' },
      { key: 'gallery', label: 'Galerie' },
      { key: 'schedule', label: 'Programme' },
      { key: 'practical', label: 'Informations pratiques' },
      { key: 'rsvp', label: 'Réponse' },
      { key: 'faq', label: 'Questions' },
      { key: 'registry', label: 'Liste de mariage' },
      { key: 'guestbook', label: 'Livre d’or' },
      { key: 'contact', label: 'Contact' },
    ],
    vocabulary: {
      project: 'Mariage',
      mission: 'Mission',
      attendee: 'Invité',
      publication: 'Publication',
      relation: 'Équipe',
      workspace: 'Espace',
    },
  },
  {
    id: 'portefeuille',
    cover: '/images/universes/portefeuille.jpg',
    label: 'Portfolio',
    labelEn: 'Portfolio',
    signature: 'Votre travail, en un lien.',
    summary:
      'L’atelier portfolio : vitrine publique, prestations, références, agenda et demandes de collaboration.',
    status: 'operational',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'agenda', 'projects', 'documents', 'messages', 'relations', 'publication', 'media'],
    sections: [
      { key: 'hero', label: 'Couverture' },
      { key: 'intro', label: 'Présentation' },
      { key: 'gallery', label: 'Œuvres' },
      { key: 'services', label: 'Prestations' },
      { key: 'agenda', label: 'Agenda' },
      { key: 'contact', label: 'Contact' },
    ],
    vocabulary: {
      project: 'Commande',
      mission: 'Collaboration',
      attendee: 'Contact',
      publication: 'Publication',
      relation: 'Réseau',
      workspace: 'Atelier',
    },
  },
  {
    id: 'artiste',
    cover: '/images/universes/artiste.jpg',
    label: 'Artiste',
    labelEn: 'Artist',
    signature: 'L’atelier et la scène.',
    summary: 'Un espace pour une pratique artistique : œuvres, commandes, dates, présentations, recherches de résidence.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'relations', 'publication', 'media'],
    sections: [
      { key: 'hero', label: 'Couverture' },
      { key: 'intro', label: 'Bio' },
      { key: 'gallery', label: 'Œuvres' },
      { key: 'agenda', label: 'Dates' },
      { key: 'contact', label: 'Contact' },
    ],
    vocabulary: {
      project: 'Œuvre',
      mission: 'Commande',
      attendee: 'Contact',
      publication: 'Publication',
      relation: 'Collectif',
      workspace: 'Atelier',
    },
  },
  {
    id: 'association',
    cover: '/images/universes/association.jpg',
    label: 'Association',
    labelEn: 'Association',
    signature: 'Une structure, des membres, des actions.',
    summary: 'Gouvernance, adhesion, planning des actions, partage de documents.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'messages', 'relations', 'publication', 'media'],
    sections: [
      { key: 'hero', label: 'Couverture' },
      { key: 'intro', label: 'Présentation' },
      { key: 'projects', label: 'Actions' },
      { key: 'agenda', label: 'Agenda' },
      { key: 'contact', label: 'Contact' },
    ],
    vocabulary: {
      project: 'Action',
      mission: 'Bénévoyat',
      attendee: 'Membre',
      publication: 'Publication',
      relation: 'Adhésion',
      workspace: 'Espace',
    },
  },
  {
    id: 'culture',
    cover: '/images/universes/culture.jpg',
    label: 'Culture',
    labelEn: 'Culture',
    signature: 'Programmation, lieux, publics.',
    summary: 'Programmes, expositions, rendez-vous, billetterie à travers les espaces de travail.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'relations', 'publication', 'media'],
    sections: [],
    vocabulary: {
      project: 'Programme',
      mission: 'Prestation',
      attendee: 'Public',
      publication: 'Publication',
      relation: 'Partenaire',
      workspace: 'Lieu',
    },
  },
  {
    id: 'territoire',
    cover: '/images/universes/territoire.jpg',
    label: 'Territoire',
    labelEn: 'Territory',
    signature: 'Un territoire, des acteurs, des rendez-vous.',
    summary: 'Cartographie d’acteurs, événements, ressources partagées, portails territoriaux.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'relations', 'publication', 'media'],
    sections: [],
    vocabulary: {
      project: 'Événement',
      mission: 'Intervention',
      attendee: 'Acteur',
      publication: 'Publication',
      relation: 'Réseau',
      workspace: 'Portail',
    },
  },
  {
    id: 'entreprise',
    cover: '/images/universes/entreprise.jpg',
    label: 'Entreprise',
    labelEn: 'Company',
    signature: 'L’atelier de l’entreprise.',
    summary: 'Espaces par équipe, projets, documents, plannings et relations clients.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'messages', 'relations', 'publication', 'media'],
    sections: [],
    vocabulary: {
      project: 'Projet',
      mission: 'Prestation',
      attendee: 'Contact',
      publication: 'Publication',
      relation: 'Collaborateur',
      workspace: 'Équipe',
    },
  },
  {
    id: 'tourisme',
    cover: '/images/universes/tourisme.jpg',
    label: 'Tourisme',
    labelEn: 'Tourism',
    signature: 'L’espace d’accueil.',
    summary: 'Offres, lieux, escapades et récits de voyage, avec réservation et agenda partagé.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'relations', 'publication', 'media'],
    sections: [],
    vocabulary: {
      project: 'Séjour',
      mission: 'Prestation',
      attendee: 'Visiteur',
      publication: 'Publication',
      relation: 'Partenaire',
      workspace: 'Espace',
    },
  },
  {
    id: 'evenement',
    cover: '/images/universes/evenement.jpg',
    label: 'Événement',
    labelEn: 'Event',
    signature: 'Un événement, une équipe, un conducteur.',
    summary: 'Planning, équipes, missions, fournisseurs, conducteur du jour J.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'messages', 'relations', 'publication', 'media'],
    sections: [],
    vocabulary: {
      project: 'Événement',
      mission: 'Mission',
      attendee: 'Invité',
      publication: 'Publication',
      relation: 'Équipe',
      workspace: 'Espace',
    },
  },
  {
    id: 'personnel',
    cover: '/images/universes/personnel.jpg',
    label: 'Personnel',
    labelEn: 'People',
    signature: 'Les personnes, leurs rôles, leurs engagements.',
    summary: 'Annuaire interne, rôles, compétences, agenda partagé, confidentialité.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'themes', 'projects', 'agenda', 'documents', 'messages', 'relations'],
    sections: [],
    vocabulary: {
      project: 'Parcours',
      mission: 'Mandat',
      attendee: 'Collaborateur',
      publication: 'Publication',
      relation: 'Équipe',
      workspace: 'Organisation',
    },
  },
  {
    id: 'personnalise',
    cover: '/images/universes/personnalise.jpg',
    label: 'Personnalisé',
    labelEn: 'Custom',
    signature: 'Votre atelier, vos instruments.',
    summary: 'Configuration libre : activer uniquement les instruments utiles, écrire son vocabulaire.',
    status: 'preview',
    accent: '#0a0a0a',
    instruments: ['editor', 'mini-site', 'themes', 'projects', 'agenda', 'documents', 'messages', 'relations', 'publication', 'media'],
    sections: [],
    vocabulary: {},
  },
];

export function getUniverse(id) {
  return UNIVERSES.find((universe) => universe.id === id) || UNIVERSES[UNIVERSES.length - 1];
}

// Catalogue de démonstration commun au sélecteur, à l'aperçu et à la création côté serveur.
export function modelsFor(universe) {
  if (!UNIVERSES.some((entry) => entry.id === universe)) return [];
  return one.models.filter((model) => universe === 'personnalise' || model.universes.includes(universe));
}

export function instantiateModel(universe, modelId, title) {
  const model = modelsFor(universe).find((entry) => entry.id === modelId);
  if (!model) return null;
  const blocks = structuredClone(model.blocks);
  const hero = blocks[0];
  if (title && (hero.title === model.brand || model.id === 'starter')) hero.title = title;
  return blocks;
}

/** Instruments livrés par le moteur (réutilisables par tous les univers). */
export const ENGINE_INSTRUMENTS = [
  { id: 'editor', label: 'Éditeur' },
  { id: 'mini-site', label: 'Mini-site' },
  { id: 'themes', label: 'Thèmes' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'projects', label: 'Projets' },
  { id: 'documents', label: 'Documents' },
  { id: 'messages', label: 'Messages' },
  { id: 'relations', label: 'Relations' },
  { id: 'publication', label: 'Publication' },
  { id: 'media', label: 'Médias' },
  { id: 'contacts', label: 'Contacts' },
];

export const ACTIVITY_KINDS = [
  { id: 'artiste', label: 'Artiste' },
  { id: 'artisan', label: 'Artisan' },
  { id: 'photographe', label: 'Photographe' },
  { id: 'videaste', label: 'Vidéaste' },
  { id: 'musicien', label: 'Musicien' },
  { id: 'dj', label: 'DJ' },
  { id: 'traiteur', label: 'Traiteur' },
  { id: 'decorateur', label: 'Décorateur' },
  { id: 'fleuriste', label: 'Fleuriste' },
  { id: 'graphiste', label: 'Graphiste' },
  { id: 'architecte', label: 'Architecte' },
  { id: 'scenariste', label: 'Scénariste' },
  { id: 'entreprise', label: 'Entreprise' },
  { id: 'association', label: 'Association' },
  { id: 'lieu', label: 'Lieu' },
  { id: 'espace_culturel', label: 'Espace culturel' },
  { id: 'territoire', label: 'Organisation territoriale' },
  { id: 'autre', label: 'Autre' },
];

export const RELATION_TYPES = [
  { id: 'membre', label: 'Membre' },
  { id: 'collaborateur', label: 'Collaborateur' },
  { id: 'client', label: 'Client' },
  { id: 'prestataire', label: 'Prestataire' },
  { id: 'partenaire', label: 'Partenaire' },
  { id: 'mentor', label: 'Mentor' },
  { id: 'employeur', label: 'Employeur' },
  { id: 'artiste_invite', label: 'Artiste invité' },
];

export const PERMISSION_SCOPES = [
  { id: 'view', label: 'Consulter' },
  { id: 'contribute', label: 'Contribuer' },
  { id: 'manage', label: 'Administrer' },
];

export const UNIVERSAL_BLOCKS = [
  { key: 'hero', label: 'Couverture' },
  { key: 'intro', label: 'Présentation' },
  { key: 'gallery', label: 'Galerie' },
  { key: 'text', label: 'Texte' },
  { key: 'list', label: 'Liste' },
  { key: 'agenda', label: 'Agenda' },
  { key: 'contact', label: 'Contact' },
];

/* -------------------------------------------------------------------------- */
/*  Atelier privé par univers (un seul moteur, des jeux d'instruments)         */
/*  route = atelier existant réutilisé ; id = rôle métier propre à l'univers    */
/* -------------------------------------------------------------------------- */
export const WORKSHOP = {
  mariage: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'mariages', label: 'Mariages', route: '/pro/mariages' },
    { id: 'demandes', label: 'Demandes', route: '/pro/demandes' },
    { id: 'missions', label: 'Missions', route: '/pro/missions' },
    { id: 'jour-j', label: 'Jour J', route: '/pro/jour-j' },
    { id: 'agenda', label: 'Agenda', route: '/pro/agenda' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'budget', label: 'Budget', route: '/pro/budget' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'portfolio', label: 'Portfolio', route: '/pro/portfolio' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  professionnel: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'clients', label: 'Clients', route: '/pro/mariages' },
    { id: 'missions', label: 'Missions', route: '/pro/missions' },
    { id: 'agenda', label: 'Agenda', route: '/pro/agenda' },
    { id: 'services', label: 'Services', route: '/pro/portfolio' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'collaborations', label: 'Collaborations', route: '/pro/demandes' },
    { id: 'budget', label: 'Honoraires', route: '/pro/budget' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  portefeuille: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'projets', label: 'Projets', route: '/pro/mariages' },
    { id: 'etudes', label: 'Études de cas', route: '/pro/portfolio' },
    { id: 'competences', label: 'Compétences & CV', route: '/pro/documents' },
    { id: 'candidatures', label: 'Candidatures privées', route: '/pro/demandes' },
    { id: 'agenda', label: 'Agenda', route: '/pro/agenda' },
    { id: 'journal', label: 'Journal', route: '/pro/messages' },
    { id: 'medias', label: 'Médias', route: '/pro/documents' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  artiste: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'oeuvres', label: 'Œuvres', route: '/pro/portfolio' },
    { id: 'prestations', label: 'Prestations', route: '/pro/missions' },
    { id: 'dates', label: 'Dates & disponibilités', route: '/pro/agenda' },
    { id: 'reservations', label: 'Demandes de réservation', route: '/pro/demandes' },
    { id: 'communication', label: 'Communication', route: '/pro/messages' },
    { id: 'medias', label: 'Médias', route: '/pro/documents' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  association: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'membres', label: 'Membres & gouvernance', route: '/pro/demandes' },
    { id: 'benevoles', label: 'Bénévoles', route: '/pro/missions' },
    { id: 'activites', label: 'Activités', route: '/pro/mariages' },
    { id: 'agenda', label: 'Agenda', route: '/pro/agenda' },
    { id: 'besoins', label: 'Besoins & ressources', route: '/pro/budget' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  culture: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'programme', label: 'Programmation', route: '/pro/mariages' },
    { id: 'artistes', label: 'Artistes', route: '/pro/demandes' },
    { id: 'lieux', label: 'Lieux', route: '/pro/missions' },
    { id: 'publics', label: 'Publics & médiation', route: '/pro/agenda' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'budget', label: 'Budget', route: '/pro/budget' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  territoire: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'cartographie', label: 'Cartographie & lieux', route: '/pro/portfolio' },
    { id: 'acteurs', label: 'Acteurs locaux', route: '/pro/demandes' },
    { id: 'commerces', label: 'Commerces', route: '/pro/missions' },
    { id: 'patrimoine', label: 'Patrimoine', route: '/pro/documents' },
    { id: 'tourisme', label: 'Tourisme', route: '/pro/agenda' },
    { id: 'evenements', label: 'Événements', route: '/pro/mariages' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'vitrine', label: 'Portail', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  entreprise: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'equipe', label: 'Équipe', route: '/pro/demandes' },
    { id: 'clients', label: 'Clients', route: '/pro/mariages' },
    { id: 'projets', label: 'Projets', route: '/pro/missions' },
    { id: 'services', label: 'Services', route: '/pro/portfolio' },
    { id: 'agenda', label: 'Agenda', route: '/pro/agenda' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'budget', label: 'Budget', route: '/pro/budget' },
    { id: 'communication', label: 'Communication', route: '/pro/messages' },
    { id: 'vitrine', label: 'Site', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  tourisme: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'hebergements', label: 'Hébergements', route: '/pro/mariages' },
    { id: 'destinations', label: 'Destinations', route: '/pro/portfolio' },
    { id: 'itineraires', label: 'Itinéraires', route: '/pro/missions' },
    { id: 'activites', label: 'Activités', route: '/pro/agenda' },
    { id: 'demandes', label: 'Demandes', route: '/pro/demandes' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  evenement: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'participants', label: 'Participants', route: '/pro/demandes' },
    { id: 'programme', label: 'Programme', route: '/pro/mariages' },
    { id: 'intervenants', label: 'Intervenants', route: '/pro/missions' },
    { id: 'logistique', label: 'Logistique', route: '/pro/jour-j' },
    { id: 'inscriptions', label: 'Inscriptions', route: '/pro/agenda' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'budget', label: 'Budget', route: '/pro/budget' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'vitrine', label: 'Programme public', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  personnel: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'agenda', label: 'Agenda', route: '/pro/agenda' },
    { id: 'projets', label: 'Projets', route: '/pro/missions' },
    { id: 'objectifs', label: 'Objectifs', route: '/pro/budget' },
    { id: 'organisation', label: 'Organisation quotidienne', route: '/pro/jour-j' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
  personnalise: [
    { id: 'dashboard', label: 'Tableau de bord', route: '/pro' },
    { id: 'agenda', label: 'Agenda', route: '/pro/agenda' },
    { id: 'documents', label: 'Documents', route: '/pro/documents' },
    { id: 'messages', label: 'Messages', route: '/pro/messages' },
    { id: 'vitrine', label: 'Vitrine', route: '/pro/mini-site' },
    { id: 'espaces', label: 'Espaces', route: '/pro/espaces' },
    { id: 'reglages', label: 'Réglages', route: '/pro/reglages' },
  ],
};

/* -------------------------------------------------------------------------- */
/*  Modèle de vitrine publique par univers (blocs génériques, éditables)        */
/* -------------------------------------------------------------------------- */
export const BLOCKS = {
  mariage: [
    { type: 'hero', eyebrow: 'Nous nous marions', title: 'Camille & Étienne', subtitle: '19 juin 2027 · Domaine de la Verrerie', cta: 'Confirmer ma présence' },
    { type: 'intro', title: 'Un oui, entourés de vous.', body: 'Notre histoire, notre programme, les informations pratiques : tout est ici.' },
    { type: 'list', title: 'Le déroulé', items: [{ title: 'Cérémonie', meta: '15 h 30' }, { title: 'Cocktail', meta: '17 h 00' }, { title: 'Dîner', meta: '20 h 00' }] },
    { type: 'contact', title: 'Une question ?', email: '', address: '' },
  ],
  professionnel: [
    { type: 'hero', eyebrow: 'Atelier professionnel', title: 'Votre métier, vos espaces.', subtitle: 'Clients, missions, agenda et vitrine dans un seul atelier.', cta: 'Voir les prestations' },
    { type: 'intro', title: 'Une méthode, pas un catalogue.', body: 'Chaque projet est un espace : ses clients, ses missions, ses documents, ses règles.' },
    { type: 'list', title: 'Prestations', items: [{ title: 'Prestation sur mesure', meta: 'Sur devis' }, { title: 'Accompagnement', meta: 'Au long cours' }] },
    { type: 'contact', title: 'Écrire au studio', email: '', address: '' },
  ],
  portefeuille: [
    { type: 'hero', eyebrow: 'Portfolio', title: 'Projets, études de cas, parcours.', subtitle: 'Une vitrine construite comme un dossier.', cta: 'Parcourir les projets' },
    { type: 'intro', title: 'Ce que je sais faire.', body: 'Chaque projet est présenté avec son contexte, sa méthode et son résultat.' },
    { type: 'gallery', title: 'Sélection', items: [] },
    { type: 'contact', title: 'Candidatures privées', email: '', address: '' },
  ],
  artiste: [
    { type: 'hero', eyebrow: 'Artiste', title: 'Œuvres, dates, commandes.', subtitle: 'Un atelier ouvert sur les的作品 et les rendez-vous.', cta: 'Voir les dates' },
    { type: 'gallery', title: 'Œuvres récentes', items: [] },
    { type: 'list', title: 'Prestations', items: [{ title: 'Commande-private', meta: 'Sur demande' }, { title: 'Résidence', meta: 'Printemps' }] },
    { type: 'contact', title: 'Écrire', email: '', address: '' },
  ],
  association: [
    { type: 'hero', eyebrow: 'Association', title: 'Une structure, des membres, des actions.', subtitle: 'Gouvernance, bénévolat, ressources et documents.', cta: 'Rejoindre' },
    { type: 'intro', title: 'Ce que nous faisons.', body: 'Nos activités, nos besoins, nos ressources — partagés avec celles et ceux qui nous rejoignent.' },
    { type: 'list', title: 'Activités', items: [{ title: 'Ateliers', meta: 'Trimestriel' }, { title: 'Sorties', meta: 'Ouvert' }] },
    { type: 'contact', title: 'Nous écrire', email: '', address: '' },
  ],
  culture: [
    { type: 'hero', eyebrow: 'Culture', title: 'Programmation, artistes, lieux.', subtitle: 'Une saison, des rendez-vous, des publics.', cta: 'Voir la saison' },
    { type: 'list', title: 'Programmation', items: [{ title: 'Exposition', meta: 'Mars' }, { title: 'Résidence', meta: 'Juin' }] },
    { type: 'agenda', title: 'Prochains rendez-vous', items: [] },
    { type: 'contact', title: 'Médiation & presse', email: '', address: '' },
  ],
  territoire: [
    { type: 'hero', eyebrow: 'Territoire', title: 'Un territoire, des acteurs, des rendez-vous.', subtitle: 'Lieux, patrimoine, commerces et événements.', cta: 'Explorer' },
    { type: 'intro', title: 'Ce qui fait le territoire.', body: 'Un inventaire vivant, tenu par ceux qui le font vivre.' },
    { type: 'gallery', title: 'Lieux', items: [] },
    { type: 'contact', title: 'Nous rejoindre', email: '', address: '' },
  ],
  entreprise: [
    { type: 'hero', eyebrow: 'Entreprise', title: 'L’atelier de l’entreprise.', subtitle: 'Équipe, clients, projets, services.', cta: 'Nos services' },
    { type: 'intro', title: 'Notre manière de travailler.', body: 'Des espaces par équipe, des documents partagés, des règles claires.' },
    { type: 'list', title: 'Services', items: [{ title: 'Accompagnement', meta: 'B2B' }, { title: 'Formation', meta: 'Sur site' }] },
    { type: 'contact', title: 'Nous contacter', email: '', address: '' },
  ],
  tourisme: [
    { type: 'hero', eyebrow: 'Tourisme', title: 'Dormir, parcourir, découvrir.', subtitle: 'Hébergements, itinéraires, activités et demandes.', cta: 'Préparer le séjour' },
    { type: 'intro', title: 'Le séjour, mode d’emploi.', body: 'Des adresses vérifiées, des itinéraires qui tiennent, des activités qui existent vraiment.' },
    { type: 'list', title: 'Séjours', items: [{ title: 'Week-end au lac', meta: '2 nuits' }, { title: 'Route des métiers', meta: '5 jours' }] },
    { type: 'contact', title: 'Réserver', email: '', address: '' },
  ],
  evenement: [
    { type: 'hero', eyebrow: 'Événement', title: 'Participants, programme, logistique.', subtitle: 'Un conducteur, une équipe, des inscriptions.', cta: 'S’inscrire' },
    { type: 'list', title: 'Programme', items: [{ title: 'Accueil', meta: '18 h 00' }, { title: 'Table ronde', meta: '19 h 00' }] },
    { type: 'agenda', title: 'Prochaines sessions', items: [] },
    { type: 'contact', title: 'Inscriptions', email: '', address: '' },
  ],
  personnel: [
    { type: 'hero', eyebrow: 'Personnel', title: 'Les personnes, leurs rôles, leurs engagements.', subtitle: 'Organisation quotidienne, projets, objectifs.', cta: 'L’espace équipe' },
    { type: 'intro', title: 'Chacun son rôle, un même horizon.', body: 'Un espace confidentiel : ni les données privées, ni les horaires non partagés ne sortent d’ici.' },
    { type: 'agenda', title: 'Organisation de la semaine', items: [] },
    { type: 'contact', title: 'Équipe', email: '', address: '' },
  ],
  personnalise: [
    { type: 'hero', eyebrow: 'Espace libre', title: 'Votre atelier, vos instruments.', subtitle: 'Commencez vide, activez ce qui vous sert.', cta: 'Composer' },
    { type: 'intro', title: 'Un espace vierge.', body: 'Ajoutez vos sections, vos couleurs, votre vocabulaire : rien n’est imposé.' },
    { type: 'contact', title: 'Contact', email: '', address: '' },
  ],
};

/* -------------------------------------------------------------------------- */
/*  Collections, paramètres et permissions par univers                          */
/* -------------------------------------------------------------------------- */
export const COLLECTIONS = {
  mariage: ['Décoration', 'Fleurs', 'Papeterie', 'Menu', 'Photo', 'Voyage'],
  professionnel: ['Clients', 'Références', 'Tarification', 'Collaborateurs'],
  portefeuille: ['Études de cas', 'Compétences', 'CV', 'Candidatures'],
  artiste: ['Œuvres', 'Commandes', 'Résidences', 'Matériaux'],
  association: ['Bénévolat', 'Ressources', 'Besoins', 'Documents'],
  culture: ['Programmes', 'Artistes', 'Lieux', 'Médiation'],
  territoire: ['Lieux', 'Patrimoine', 'Commerces', 'Acteurs'],
  entreprise: ['Offres', 'Clients', 'Processus', 'Équipe'],
  tourisme: ['Hébergements', 'Itinéraires', 'Activités', 'Saisons'],
  evenement: ['Participants', 'Intervenants', 'Logistique', 'Inscriptions'],
  personnel: ['Objectifs', 'Rituels', 'Documents', 'Confidentiel'],
  personnalise: ['À définir'],
};

export const PARAMETERS = {
  mariage: ['date', 'lieu', 'convives', 'repas'],
  professionnel: ['clients', 'missions', 'honoraires', 'disponibilites'],
  portefeuille: ['projets', 'competences', 'candidatures', 'medias'],
  artiste: ['oeuvres', 'prestations', 'dates', 'reservations'],
  association: ['membres', 'gouvernance', 'benevoles', 'ressources'],
  culture: ['programmation', 'artistes', 'lieux', 'publics'],
  territoire: ['lieux', 'patrimoine', 'acteurs', 'tourisme'],
  entreprise: ['equipe', 'clients', 'projets', 'services'],
  tourisme: ['hebergements', 'itineraires', 'destinations', 'demandes'],
  evenement: ['participants', 'programme', 'intervenants', 'logistique'],
  personnel: ['agenda', 'projets', 'objectifs', 'organisation'],
  personnalise: ['instruments', 'sections', 'vocabulaire'],
};

export const DEFAULT_PERMISSIONS = {
  owner: ['manage', 'contribute', 'view'],
  provider: ['contribute', 'view'],
  member: ['view'],
  guest: [],
};

/* --- fusion dans le catalogue --------------------------------------------- */
UNIVERSES.forEach((universe) => {
  universe.workshop = WORKSHOP[universe.id] || WORKSHOP.personnalise;
  universe.blocks = BLOCKS[universe.id] || BLOCKS.personnalise;
  universe.collections = COLLECTIONS[universe.id] || COLLECTIONS.personnalise;
  universe.parameters = PARAMETERS[universe.id] || PARAMETERS.personnalise;
  universe.permissions = DEFAULT_PERMISSIONS;
});

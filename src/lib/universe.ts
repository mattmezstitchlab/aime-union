import { formatDate } from './format';
import type { Wedding } from './types';

/* -------------------------------------------------------------------------- */
/*  Univers « Mariage » — manifeste versionné installable dans AIME ONE        */
/*  Les instruments listés ici sont universels : ils ne transportent pas de    */
/*  vocabulaire métier dans leur contrat, uniquement des rôles génériques.     */
/* -------------------------------------------------------------------------- */

export const UNIVERSE_ID = 'mariage';
export const UNIVERSE_VERSION = '1.0.0';

export type InstrumentScope = 'universal' | 'domain';

export interface Instrument {
  /** Identifiant technique de l’instrument (universel). */
  id: string;
  /** Libellé affiché dans l’interface. */
  label: string;
  labelEn: string;
  /** true = réutilisable tel quel dans un autre univers AIME ONE. */
  universal: boolean;
  /** Entité persistée responsable. */
  entity: string;
  /** Ressource exposée par l’API. */
  apiResource: string;
  /** Rôle générique du contrat (aucun vocabulaire de mariage). */
  contractRole: string;
  /** Relations dont l’instrument dérive ses représentations. */
  derivesFrom: string[];
  /** Capacités exposées. */
  capabilities: string[];
}

export const INSTRUMENTS: Instrument[] = [
  {
    id: 'editor',
    label: 'Éditeur',
    labelEn: 'Editor',
    universal: true,
    entity: 'sections',
    apiResource: 'sections',
    contractRole: 'structured-content-blocks',
    derivesFrom: ['identity', 'media'],
    capabilities: ['compose', 'reorder', 'activate', 'preview'],
  },
  {
    id: 'mini-site',
    label: 'Mini-site',
    labelEn: 'Mini-site',
    universal: true,
    entity: 'sections',
    apiResource: 'sections',
    contractRole: 'published-web-rendering',
    derivesFrom: ['identity', 'editor', 'schedule', 'program'],
    capabilities: ['render', 'publish', 'share'],
  },
  {
    id: 'themes',
    label: 'Thèmes',
    labelEn: 'Themes',
    universal: true,
    entity: 'weddings',
    apiResource: 'wedding',
    contractRole: 'design-parameters',
    derivesFrom: ['tokens'],
    capabilities: ['preset', 'accent', 'typography', 'radius'],
  },
  {
    id: 'collections',
    label: 'Collections',
    labelEn: 'Collections',
    universal: true,
    entity: 'inspirations',
    apiResource: 'inspirations',
    contractRole: 'curated-references',
    derivesFrom: ['media'],
    capabilities: ['capture', 'tag', 'filter'],
  },
  {
    id: 'attendees',
    label: 'Invités',
    labelEn: 'Guests',
    universal: true,
    entity: 'guests',
    apiResource: 'guests',
    contractRole: 'attendee-records',
    derivesFrom: ['identity'],
    capabilities: ['import', 'segment', 'export', 'invite'],
  },
  {
    id: 'rsvp',
    label: 'RSVP',
    labelEn: 'RSVP',
    universal: true,
    entity: 'guests',
    apiResource: 'guests',
    contractRole: 'attendance-response',
    derivesFrom: ['guests', 'identity'],
    capabilities: ['respond', 'modify-with-token', 'aggregate'],
  },
  {
    id: 'seating',
    label: 'Plan de table',
    labelEn: 'Seating',
    universal: true,
    entity: 'guest_tables',
    apiResource: 'tables',
    contractRole: 'capacity-allocation',
    derivesFrom: ['guests'],
    capabilities: ['allocate', 'balance', 'export'],
  },
  {
    id: 'schedule',
    label: 'Programme',
    labelEn: 'Schedule',
    universal: true,
    entity: 'schedule_items',
    apiResource: 'schedule',
    contractRole: 'time-ordered-program',
    derivesFrom: ['identity'],
    capabilities: ['sequence', 'publish'],
  },
  {
    id: 'budget',
    label: 'Budget',
    labelEn: 'Budget',
    universal: true,
    entity: 'budget_items',
    apiResource: 'budget',
    contractRole: 'cost-ledger',
    derivesFrom: ['identity'],
    capabilities: ['plan', 'commit', 'settle'],
  },
  {
    id: 'tasks',
    label: 'Tâches',
    labelEn: 'Tasks',
    universal: true,
    entity: 'tasks',
    apiResource: 'tasks',
    contractRole: 'checklist',
    derivesFrom: ['schedule'],
    capabilities: ['assign', 'due', 'complete'],
  },
  {
    id: 'moodboard',
    label: 'Moodboard',
    labelEn: 'Moodboard',
    universal: true,
    entity: 'inspirations',
    apiResource: 'inspirations',
    contractRole: 'visual-references',
    derivesFrom: ['media'],
    capabilities: ['capture', 'annotate'],
  },
  {
    id: 'communication',
    label: 'Communication',
    labelEn: 'Communication',
    universal: true,
    entity: 'weddings',
    apiResource: 'wedding',
    contractRole: 'templated-messages',
    derivesFrom: ['identity', 'schedule', 'guests'],
    capabilities: ['render', 'copy', 'remind'],
  },
  {
    id: 'messages',
    label: 'Messages',
    labelEn: 'Messages',
    universal: true,
    entity: 'messages',
    apiResource: 'messages',
    contractRole: 'attendee-messages',
    derivesFrom: ['guests'],
    capabilities: ['receive', 'moderate'],
  },
  {
    id: 'publication',
    label: 'Publication',
    labelEn: 'Publication',
    universal: true,
    entity: 'weddings',
    apiResource: 'wedding',
    contractRole: 'visibility-lifecycle',
    derivesFrom: ['mini-site'],
    capabilities: ['draft', 'publish', 'unpublish'],
  },
  {
    id: 'media',
    label: 'Médias',
    labelEn: 'Media',
    universal: true,
    entity: 'media',
    apiResource: 'upload',
    contractRole: 'binary-assets',
    derivesFrom: [],
    capabilities: ['upload', 'serve', 'attach'],
  },
];

/* -------------------------------------------------------------------------- */
/*  Relations causales : instrument -> représentations autorisées                */
/* -------------------------------------------------------------------------- */

export interface Relation {
  from: string;
  to: string;
  propagation: 'derived' | 'explicit' | 'aggregated';
  description: string;
}

export const RELATIONS: Relation[] = [
  { from: 'identity', to: 'mini-site', propagation: 'derived', description: 'Date, lieu et prenoms alimentent la couverture et le pied de page du mini-site.' },
  { from: 'identity', to: 'communication', propagation: 'derived', description: 'Les messages utilisent les variables du mariage (date, lieu, lien).' },
  { from: 'identity', to: 'schedule', propagation: 'derived', description: 'Le programme est daté par la date du mariage.' },
  { from: 'guests', to: 'rsvp', propagation: 'explicit', description: 'Chaque réponse RSVP porte un jeton personnel et ne modifie que sa propre ligne.' },
  { from: 'rsvp', to: 'dashboard', propagation: 'aggregated', description: 'Taux de réponse, personnes confirmées et menus sont agrégés à la volée.' },
  { from: 'rsvp', to: 'seating', propagation: 'aggregated', description: 'Les convives sans table alimentent la file des convives à placer.' },
  { from: 'seating', to: 'mini-site', propagation: 'explicit', description: 'Le plan de table est publié dans le mini-site.' },
  { from: 'schedule', to: 'mini-site', propagation: 'derived', description: 'Le programme du jour est rendu dans la section Programme.' },
  { from: 'budget', to: 'dashboard', propagation: 'aggregated', description: 'Prévu, réel et réglé sont agrégés par catégorie.' },
  { from: 'tasks', to: 'schedule', propagation: 'derived', description: 'Les échéances alimentent le tableau de bord et les rappels.' },
  { from: 'media', to: 'mini-site', propagation: 'explicit', description: 'Une image téléversée devient la couverture ou une entrée de galerie.' },
  { from: 'publication', to: 'mini-site', propagation: 'explicit', description: 'Seul un mini-site publié est accessible publiquement.' },
];

/* -------------------------------------------------------------------------- */
/*  Dérivation : le contenu du mini-site suit l’identité du mariage             */
/* -------------------------------------------------------------------------- */

function joinNonEmpty(parts: (string | null | undefined)[], separator = ' · ') {
  return parts
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join(separator);
}

/**
 * Complète le contenu d’une section avec les valeurs dérivées de l’identité.
 * Un champ rempli par le couple reste prioritaire : la dérivation ne
 * s’applique qu’aux champs laissés vides.
 */
export function deriveSectionContent(
  wedding: Wedding,
  sectionKey: string,
  content: Record<string, unknown>,
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...content };
  const str = (key: string) => (typeof next[key] === 'string' ? (next[key] as string) : '');

  const dateLabel = wedding.wedding_date ? formatDate(wedding.wedding_date) : '';
  const location = joinNonEmpty([wedding.venue, wedding.city]);

  if (sectionKey === 'hero') {
    if (!str('title')) {
      next.title = joinNonEmpty([wedding.partner_a, wedding.partner_b], ' & ');
    }
    if (!str('subtitle')) {
      next.subtitle = joinNonEmpty([dateLabel, location]);
    }
  }

  if (sectionKey === 'rsvp') {
    if (!str('deadline') && wedding.rsvp_deadline) {
      next.deadline = wedding.rsvp_deadline;
    }
    if (!str('body')) {
      const deadline = wedding.rsvp_deadline ? formatDate(wedding.rsvp_deadline) : '';
      next.body = deadline
        ? `Merci de répondre avant le ${deadline}. Un seul formulaire par foyer.`
        : 'Merci de confirmer votre présence via le formulaire ci-dessous.';
    }
  }

  if (sectionKey === 'contact') {
    if (!str('email')) next.email = '';
    if (!str('address')) next.address = joinNonEmpty([wedding.address, wedding.city], ', ');
  }

  if (sectionKey === 'schedule' && !str('title')) {
    next.title = 'Le déroulé de la journée';
  }

  return next;
}

/* -------------------------------------------------------------------------- */
/*  Manifeste installable                                                     */
/* -------------------------------------------------------------------------- */

export const UNIVERSE_MANIFEST = {
  id: UNIVERSE_ID,
  version: UNIVERSE_VERSION,
  label: 'Mariage',
  labelEn: 'Wedding',
  engine: 'aime-one',
  compatibility: { 'aime-one': '>=1.0.0' },
  instruments: INSTRUMENTS.map((instrument) => ({
    id: instrument.id,
    label: instrument.label,
    universal: instrument.universal,
    entity: instrument.entity,
    contractRole: instrument.contractRole,
    derivesFrom: instrument.derivesFrom,
    capabilities: instrument.capabilities,
  })),
  relations: RELATIONS,
  tokens: 'aime-one/tokens.json',
  translations: ['aime-one/translations/fr.json', 'aime-one/translations/en.json'],
  tests: 'scripts/test-aime-one.mjs',
  dependencies: {
    runtime: ['@supabase/supabase-js'],
    engine: ['react', 'vite', 'tailwindcss'],
  },
} as const;

export function instrumentById(id: string) {
  return INSTRUMENTS.find((instrument) => instrument.id === id);
}

// Catalogue des univers : source de vérité serveur (api/_universes.js).
// Réexporté pour le front afin d’éviter toute divergence de vocabulaire.
import {
  UNIVERSES as RAW_UNIVERSES,
  ENGINE_INSTRUMENTS,
  ACTIVITY_KINDS,
  RELATION_TYPES,
  PERMISSION_SCOPES,
  UNIVERSAL_BLOCKS,
  getUniverse as getUniverseRaw,
} from '../../api/_universes.js';

export interface UniverseWorkshopEntry {
  id: string;
  label: string;
  route: string;
}

export interface Universe {
  id: string;
  label: string;
  labelEn: string;
  cover: string;
  signature: string;
  summary: string;
  status: 'operational' | 'preview';
  accent: string;
  instruments: string[];
  sections: { key: string; label: string }[];
  vocabulary: Record<string, string>;
  /** Atelier privé : onglets et instruments selon l’univers. */
  workshop: UniverseWorkshopEntry[];
  /** Modèle de vitrine publique (blocs génériques). */
  blocks: Record<string, unknown>[];
  /** Collections proposées (moodboard). */
  collections: string[];
  /** Paramètres spécifiques de l’univers. */
  parameters: string[];
  /** Permissions par défaut. */
  permissions: Record<string, string[]>;
}

export const UNIVERSES = RAW_UNIVERSES as unknown as Universe[];

export {
  ENGINE_INSTRUMENTS,
  ACTIVITY_KINDS,
  RELATION_TYPES,
  PERMISSION_SCOPES,
  UNIVERSAL_BLOCKS,
};

export function getUniverse(id?: string | null): Universe {
  return (getUniverseRaw(id) as unknown as Universe) || UNIVERSES[UNIVERSES.length - 1];
}

export const UNIVERSAL_BLOCK_TYPES = [
  { key: 'hero', label: 'Couverture' },
  { key: 'intro', label: 'Présentation' },
  { key: 'gallery', label: 'Galerie' },
  { key: 'text', label: 'Texte' },
  { key: 'list', label: 'Liste' },
  { key: 'agenda', label: 'Agenda' },
  { key: 'contact', label: 'Contact' },
];

export function universeStatusLabel(status: string) {
  return status === 'operational' ? 'Opérationnel' : 'En préparation';
}

/** Public product page, shared by every entry point. */
export function universeLandingPath(id:string) { return id==='mariage'?'/mariage':'/univers/'+encodeURIComponent(id); }
export function universeExamplePath(id:string) { return id==='mariage'?'/site/demonstration':universeLandingPath(id)+'/exemple'; }
export function universeStartPath(id:string) { return id==='mariage'?'/studio':'/espaces?univers='+encodeURIComponent(id)+'&creer=1'; }

/** Shared hero photograph for the public product page and home carousel. */
export function universeHeroImage(universe:Pick<Universe,'id'|'cover'>) { return universe.id==='mariage'?'/images/hero.jpg':universe.cover; }

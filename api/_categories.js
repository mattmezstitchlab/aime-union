/**
 * Catégories de prestataires — source de vérité serveur.
 * Configurables par l’équipe (catégorie « autre » incluse).
 */
export const PROVIDER_CATEGORIES = [
  { id: 'musicien', label: 'Musicien' },
  { id: 'dj', label: 'DJ' },
  { id: 'photographe', label: 'Photographe' },
  { id: 'videaste', label: 'Vidéaste' },
  { id: 'traiteur', label: 'Traiteur' },
  { id: 'lieu', label: 'Lieu' },
  { id: 'planner', label: 'Wedding planner' },
  { id: 'fleuriste', label: 'Fleuriste' },
  { id: 'decorateur', label: 'Décorateur' },
  { id: 'officiant', label: 'Officiant' },
  { id: 'transporteur', label: 'Transporteur' },
  { id: 'artisan', label: 'Artisan' },
  { id: 'autre', label: 'Autre' },
];

export const MISSION_STATUSES = [
  { id: 'to_contact', label: 'À contacter' },
  { id: 'invited', label: 'Invité' },
  { id: 'discussing', label: 'En discussion' },
  { id: 'confirmed', label: 'Confirmé' },
  { id: 'done', label: 'Terminé' },
  { id: 'cancelled', label: 'Annulé' },
];

export const DOCUMENT_VISIBILITIES = [
  { id: 'team', label: 'Équipe uniquement' },
  { id: 'provider', label: 'Prestataires concernés' },
  { id: 'public', label: 'Public' },
];

export const MESSAGE_VISIBILITIES = [
  { id: 'team', label: 'Équipe uniquement' },
  { id: 'providers', label: 'Tous les prestataires' },
  { id: 'public', label: 'Invités' },
];

export function categoryLabel(id) {
  const found = PROVIDER_CATEGORIES.find((category) => category.id === id);
  return found ? found.label : 'Autre';
}

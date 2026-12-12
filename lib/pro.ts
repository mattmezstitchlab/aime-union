export interface ProviderMember {
  id: number;
  wedding_id: number;
  user_id: string | null;
  email?: string;
  name: string;
  role: 'owner' | 'provider';
  provider_category: string | null;
  company: string | null;
  phone: string | null;
  status: 'invited' | 'active' | 'revoked';
  invite_token?: string | null;
  permissions?: Record<string, boolean>;
}

export interface ProviderMission {
  id: number;
  wedding_id: number;
  member_id: number;
  provider_user_id: string | null;
  title: string;
  category: string;
  description: string | null;
  status: 'to_contact' | 'invited' | 'discussing' | 'confirmed' | 'done' | 'cancelled';
  schedule_item_id: number | null;
  location: string | null;
  starts_at: string | null;
  ends_at: string | null;
  fee: number;
  documents: string[];
  notes: string | null;
  state: {
    preparation?: string;
    issue?: string;
    issue_at?: string;
    proposal?: { field: string; value: string; label?: string };
    proposal_at?: string;
    acknowledged_at?: string;
  };
}

export interface ProviderProfile {
  id: number;
  user_id: string;
  slug: string;
  business_name: string;
  category: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  bio: string | null;
  services: { label: string; detail?: string }[];
  portfolio: { title: string; url?: string; image?: string }[];
  website: string | null;
  published: boolean;
}

export interface SpaceDocument {
  id: number;
  wedding_id: number;
  owner_member_id: number | null;
  provider_user_id: string | null;
  title: string;
  kind: string;
  url: string | null;
  visibility: 'team' | 'provider' | 'public';
  created_at: string;
}

export interface SpaceMessage {
  id: number;
  wedding_id: number;
  author_user_id: string;
  author_member_id: number | null;
  body: string;
  visibility: 'team' | 'providers' | 'public';
  created_at: string;
}

export interface SpaceScheduleItem {
  id: number;
  wedding_id: number;
  start_time: string;
  end_time: string | null;
  title: string;
  description: string | null;
  location: string | null;
  category: string | null;
  sort_order: number;
}

export interface SpaceGuest {
  id: number;
  name: string;
  table_id: number | null;
  meal: string | null;
  allergies: string | null;
  status: string;
  party_size: number;
}

export interface WeddingSpace {
  role: 'owner' | 'provider';
  wedding: {
    id: number;
    slug: string;
    title: string;
    wedding_date: string;
    venue: string;
    address: string;
    city: string;
    published?: boolean;
  };
  schedule: SpaceScheduleItem[];
  missions: ProviderMission[];
  members: { id: number; name: string; role: string; provider_category?: string | null; company?: string | null; status?: string }[];
  documents: SpaceDocument[];
  messages: SpaceMessage[];
  guests: SpaceGuest[];
  guestCount?: number;
  budget: { id: number; category: string; label: string; planned: number; actual: number; paid: boolean }[];
  foodAccess?: boolean;
}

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

export function categoryLabel(id?: string | null) {
  return PROVIDER_CATEGORIES.find((category) => category.id === id)?.label || 'Autre';
}

export const PREPARATION_STATES = [
  { id: 'not_started', label: 'Non commencée' },
  { id: 'in_progress', label: 'En cours' },
  { id: 'ready', label: 'Prêt' },
  { id: 'blocked', label: 'Bloqué' },
];

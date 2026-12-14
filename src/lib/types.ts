export interface Wedding {
  id: number;
  user_id: string;
  slug: string;
  partner_a: string;
  partner_b: string;
  title: string;
  wedding_date: string;
  venue: string;
  address: string;
  city: string;
  theme: string;
  accent: string;
  display_font: string | null;
  body_font: string | null;
  hero_image: string;
  published: boolean;
  rsvp_deadline: string | null;
  created_at: string;
}

export interface Section {
  id: number;
  wedding_id: number;
  section_key: string;
  label: string;
  enabled: boolean;
  sort_order: number;
  content: Record<string, unknown>;
  updated_at?: string;
}

export type GuestStatus = 'pending' | 'accepted' | 'declined' | 'maybe';

export interface Guest {
  id: number;
  wedding_id: number;
  name: string;
  email: string;
  phone: string | null;
  group_name: string | null;
  side: string | null;
  status: GuestStatus;
  party_size: number;
  plus_one: boolean;
  meal: string | null;
  allergies: string | null;
  message: string | null;
  song_request: string | null;
  table_id: number | null;
  is_vip: boolean;
  token: string;
  moment_access?: number[] | null;
  created_at: string;
}

export interface Table {
  id: number;
  wedding_id: number;
  name: string;
  capacity: number;
  shape: string | null;
  notes: string | null;
  sort_order: number;
}

export interface ScheduleItem {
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

export interface Task {
  id: number;
  wedding_id: number;
  title: string;
  category: string | null;
  due_date: string | null;
  done: boolean;
  priority: string | null;
  notes: string | null;
  created_at: string;
}

export interface BudgetItem {
  id: number;
  wedding_id: number;
  category: string;
  label: string;
  planned: number;
  actual: number;
  paid: boolean;
  paid_amount?: number | null;
  notes: string | null;
  created_at: string;
}

export interface Faq {
  id: number;
  wedding_id: number;
  question: string;
  answer: string;
  sort_order: number;
}

export interface Inspiration {
  id: number;
  wedding_id: number;
  title: string;
  image: string | null;
  url: string | null;
  category: string | null;
  note: string | null;
  created_at: string;
}

export interface GuestMessage {
  id: number;
  wedding_id: number;
  author: string;
  body: string;
  email: string | null;
  created_at: string;
}

export interface StudioBundle {
  wedding: Wedding;
  publicEnabled?: boolean;
  sections: Section[];
  guests: Guest[];
  tables: Table[];
  schedule: ScheduleItem[];
  tasks: Task[];
  budget: BudgetItem[];
  faqs: Faq[];
  inspirations: Inspiration[];
  messages: GuestMessage[];
}

export interface PublicBundle {
  wedding: Wedding;
  publicEnabled?: boolean;
  sections: Section[];
  schedule: ScheduleItem[];
  faqs: Faq[];
  stats: { invited: number; accepted: number; declined: number; pending: number; people: number };
  /** Pré-remplissage obtenu via un lien d'invitation personnel (jeton porteur). */
  invite?: { name: string; email: string; party_size: number; token: string } | null;
}

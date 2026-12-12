-- =====================================================================
-- UNION — l'atelier de mariage
-- Migration 0001 : installation vierge (Postgres / Supabase)
-- À appliquer avec : supabase db push  |  psql "$SUPABASE_DB_URL" -f 0001_init.sql
-- =====================================================================

create extension if not exists "pgcrypto";

-- ------------------------------- univers -------------------------------
create table if not exists public.weddings (
  id            serial primary key,
  user_id       text not null,
  slug          text not null unique,
  partner_a     text not null default 'Prénom',
  partner_b     text not null default 'Prénom',
  title         text not null default 'Notre mariage',
  wedding_date  timestamptz,
  venue         text,
  address       text,
  city          text,
  theme         text not null default 'noir',
  accent        text,
  display_font  text,
  body_font     text,
  hero_image    text,
  published     boolean not null default false,
  rsvp_deadline date,
  created_at    timestamptz not null default now()
);

create table if not exists public.sections (
  id          serial primary key,
  wedding_id  integer not null references public.weddings(id) on delete cascade,
  user_id     text not null,
  section_key text not null,
  label       text,
  enabled     boolean not null default true,
  sort_order  integer not null default 0,
  content     jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

create table if not exists public.guest_tables (
  id         serial primary key,
  wedding_id integer not null references public.weddings(id) on delete cascade,
  user_id    text not null,
  name       text not null,
  capacity   integer not null default 10,
  shape      text,
  notes      text,
  sort_order integer not null default 0
);

create table if not exists public.guests (
  id            serial primary key,
  wedding_id    integer not null references public.weddings(id) on delete cascade,
  user_id       text not null,
  name          text not null,
  email         text,
  phone         text,
  group_name    text,
  side          text,
  status        text not null default 'pending',
  party_size    integer not null default 1,
  plus_one      boolean not null default false,
  meal          text,
  allergies     text,
  message       text,
  song_request  text,
  table_id      integer references public.guest_tables(id) on delete set null,
  is_vip        boolean not null default false,
  token         text,
  created_at    timestamptz not null default now()
);


create table if not exists public.schedule_items (
  id          serial primary key,
  wedding_id  integer not null references public.weddings(id) on delete cascade,
  user_id     text not null,
  start_time  text,
  end_time    text,
  title       text not null,
  description text,
  location    text,
  category    text,
  sort_order  integer not null default 0
);

create table if not exists public.tasks (
  id         serial primary key,
  wedding_id integer not null references public.weddings(id) on delete cascade,
  user_id    text not null,
  title      text not null,
  category   text,
  due_date   date,
  done       boolean not null default false,
  priority   text,
  notes      text,
  created_at timestamptz not null default now()
);

create table if not exists public.budget_items (
  id         serial primary key,
  wedding_id integer not null references public.weddings(id) on delete cascade,
  user_id    text not null,
  category   text not null,
  label      text not null,
  planned    numeric not null default 0,
  actual     numeric not null default 0,
  paid       boolean not null default false,
  notes      text,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id         serial primary key,
  wedding_id integer not null references public.weddings(id) on delete cascade,
  user_id    text not null,
  question   text not null,
  answer     text not null,
  sort_order integer not null default 0
);

create table if not exists public.inspirations (
  id         serial primary key,
  wedding_id integer not null references public.weddings(id) on delete cascade,
  user_id    text not null,
  title      text not null,
  image      text,
  url        text,
  category   text,
  note       text,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id         serial primary key,
  wedding_id integer not null references public.weddings(id) on delete cascade,
  user_id    text not null,
  author     text not null,
  body       text not null,
  email      text,
  created_at timestamptz not null default now()
);

create table if not exists public.media (
  id          serial primary key,
  wedding_id  integer references public.weddings(id) on delete cascade,
  user_id     text not null,
  file_name   text,
  mime_type   text,
  data        text,
  created_at  timestamptz not null default now()
);

-- ------------------------- équipe & prestataires ------------------------
create table if not exists public.members (
  id                serial primary key,
  wedding_id        integer not null references public.weddings(id) on delete cascade,
  user_id           text,
  email             text not null,
  name              text not null,
  role              text not null default 'provider',   -- owner | provider
  provider_category text,
  company           text,
  phone             text,
  status            text not null default 'invited',    -- invited | active | revoked
  invite_token      text,
  permissions       jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.providers (
  id            serial primary key,
  user_id       text not null,
  slug          text not null unique,
  business_name text not null,
  category      text not null default 'autre',
  email         text,
  phone         text,
  city          text,
  bio           text,
  services      jsonb not null default '[]'::jsonb,
  portfolio     jsonb not null default '[]'::jsonb,
  website       text,
  published     boolean not null default false,
  created_at    timestamptz not null default now()
);

create table if not exists public.provider_missions (
  id                serial primary key,
  wedding_id        integer not null references public.weddings(id) on delete cascade,
  member_id         integer references public.members(id) on delete cascade,
  provider_user_id  text,
  title             text not null,
  category          text not null default 'autre',
  description       text,
  status            text not null default 'to_contact',
  schedule_item_id  integer references public.schedule_items(id) on delete set null,
  location          text,
  starts_at         text,
  ends_at           text,
  fee               numeric not null default 0,
  documents         jsonb not null default '[]'::jsonb,
  notes             text,
  state             jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.documents (
  id                serial primary key,
  wedding_id        integer not null references public.weddings(id) on delete cascade,
  owner_member_id   integer references public.members(id) on delete set null,
  provider_user_id  text,
  title             text not null,
  kind              text default 'autre',
  url               text,
  visibility        text not null default 'team',        -- team | provider | public
  created_at        timestamptz not null default now()
);

create table if not exists public.wedding_messages (
  id               serial primary key,
  wedding_id       integer not null references public.weddings(id) on delete cascade,
  author_user_id   text,
  author_member_id integer references public.members(id) on delete set null,
  body             text not null,
  visibility       text not null default 'team',         -- team | providers | public
  created_at       timestamptz not null default now()
);

-- ------------------------------- index ---------------------------------
create index if not exists idx_sections_wedding   on public.sections(wedding_id, sort_order);
create index if not exists idx_guests_wedding      on public.guests(wedding_id);
create index if not exists idx_guests_token       on public.guests(wedding_id, token);
create index if not exists idx_tables_wedding     on public.guest_tables(wedding_id, sort_order);
create index if not exists idx_schedule_wedding   on public.schedule_items(wedding_id, sort_order);
create index if not exists idx_tasks_wedding      on public.tasks(wedding_id);
create index if not exists idx_budget_wedding     on public.budget_items(wedding_id);
create index if not exists idx_faqs_wedding       on public.faqs(wedding_id, sort_order);
create index if not exists idx_ideas_wedding      on public.inspirations(wedding_id);
create index if not exists idx_messages_wedding   on public.messages(wedding_id, created_at desc);
create index if not exists idx_members_wedding    on public.members(wedding_id);
create index if not exists idx_members_user       on public.members(user_id);
create index if not exists idx_missions_wedding   on public.provider_missions(wedding_id);
create index if not exists idx_missions_provider  on public.provider_missions(provider_user_id);
create index if not exists idx_documents_wedding  on public.documents(wedding_id);
create index if not exists idx_wmessages_wedding  on public.wedding_messages(wedding_id, created_at desc);

-- ======================== ROW LEVEL SECURITY ============================
alter table public.weddings       enable row level security;
alter table public.sections      enable row level security;
alter table public.guests        enable row level security;
alter table public.guest_tables  enable row level security;
alter table public.schedule_items enable row level security;
alter table public.tasks         enable row level security;
alter table public.budget_items  enable row level security;
alter table public.faqs          enable row level security;
alter table public.inspirations  enable row level security;
alter table public.messages      enable row level security;
alter table public.media         enable row level security;
alter table public.members       enable row level security;
alter table public.providers     enable row level security;
alter table public.provider_missions enable row level security;
alter table public.documents     enable row level security;
alter table public.wedding_messages enable row level security;

-- 1. Propriétaires : lecture/écriture de leurs lignes.
do $$
declare t text;
begin
  foreach t in array array['weddings','sections','guests','guest_tables','schedule_items','tasks',
                            'budget_items','faqs','inspirations','messages','media']
  loop
    execute format('drop policy if exists owners_manage_%1$s on %1$I', t);
    execute format(
      'create policy owners_manage_%1$s on %1$I for all to authenticated using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id)',
      t);
  end loop;
end $$;

-- Wedding-scoped owner management; membership rows cannot self-promote.
do $$
declare t text;
begin
  foreach t in array array['members','provider_missions','documents','wedding_messages']
  loop
    execute format('drop policy if exists owners_manage_%1$s on public.%1$I', t);
    execute format('create policy owners_manage_%1$s on public.%1$I for all to authenticated using (exists (select 1 from public.weddings w where w.id = %1$I.wedding_id and w.user_id = auth.uid()::text)) with check (exists (select 1 from public.weddings w where w.id = %1$I.wedding_id and w.user_id = auth.uid()::text))', t);
  end loop;
end $$;

-- Existing owner rows must also belong to a wedding owned by the caller.
do $$
declare t text;
begin
  foreach t in array array['sections','guests','guest_tables','schedule_items','tasks','budget_items','faqs','inspirations','messages','media']
  loop
    execute format('drop policy if exists owners_manage_%1$s on public.%1$I', t);
    execute format('create policy owners_manage_%1$s on public.%1$I for all to authenticated using (user_id = auth.uid()::text and exists (select 1 from public.weddings w where w.id = %1$I.wedding_id and w.user_id = auth.uid()::text)) with check (user_id = auth.uid()::text and exists (select 1 from public.weddings w where w.id = %1$I.wedding_id and w.user_id = auth.uid()::text))', t);
  end loop;
end $$;

-- 2. Prestataires : lecture de leurs propres lignes et des lignes membre.
drop policy if exists providers_read_own_membership on members;
create policy providers_read_own_membership on members
  for select to authenticated
  using (auth.uid()::text = user_id);

drop policy if exists providers_manage_own_profile on providers;
create policy providers_manage_own_profile on providers
  for all to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

-- 3. Lecture publique limitée aux mariages publiés.
do $$
declare t text;
begin
  foreach t in array array['sections','faqs','schedule_items']
  loop
    execute format('drop policy if exists public_read_%1$s on %1$I', t);
    execute format(
      'create policy public_read_%1$s on %1$I for select to anon, authenticated using (exists (select 1 from public.weddings w where w.id = %1$I.wedding_id and w.published = true))',
      t);
  end loop;
end $$;

drop policy if exists public_read_weddings on weddings;
create policy public_read_weddings on weddings
  for select to anon, authenticated
  using (published = true);

drop policy if exists public_read_providers on providers;
create policy public_read_providers on providers
  for select to anon, authenticated
  using (published = true);

-- 4. Écritures publiques limitées (RSVP, livre d’or) et sans lecture.
drop policy if exists public_insert_guests on guests;
-- RSVP writes must pass through the gated server API, not direct client INSERT.

drop policy if exists public_insert_messages on messages;
-- Public guestbook writes must pass through the gated server API.

drop policy if exists public_read_media on media;
create policy public_read_media on media
  for select to anon, authenticated
  using (exists (select 1 from public.weddings w where w.id = media.wedding_id and w.published = true));

-- 5. Les messages d’espace de travail ne sont jamais publics.
drop policy if exists public_read_wedding_messages on wedding_messages;

-- =====================================================================
-- UNION — migration 0003 : écosystème universel
-- Identité, organisation, activité, espace, projet, relation, permission,
-- publication, agenda. Le mariage reste piloté par ses tables dédiées.
-- =====================================================================

create table if not exists public.identities (
  id           serial primary key,
  user_id      text not null,
  email        text,                    -- adresse canonique, écrite par le serveur
  display_name text,
  headline     text,
  city         text,
  avatar       text,
  bio          text,
  links        jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now()
);

create table if not exists public.organizations (
  id             serial primary key,
  owner_user_id  text not null,
  name           text not null,
  slug           text not null unique,
  kind           text not null default 'entreprise',
  universe       text not null default 'entreprise',
  logo           text,
  accent         text,
  bio            text,
  city           text,
  links          jsonb not null default '[]'::jsonb,
  created_at     timestamptz not null default now()
);

create table if not exists public.activities (
  id           serial primary key,
  subject_type text not null default 'user',
  subject_id   integer,
  user_id      text not null,
  kind         text not null default 'autre',
  title        text not null,
  summary      text,
  universe     text not null default 'portefeuille',
  is_primary   boolean not null default false,
  created_at   timestamptz not null default now()
);

create table if not exists public.workspaces (
  id              serial primary key,
  owner_user_id   text not null,
  organization_id integer references public.organizations(id) on delete set null,
  identity_id     integer references public.identities(id) on delete set null,
  slug            text not null unique,
  title           text not null,
  universe        text not null default 'portefeuille',
  activity_id     integer references public.activities(id) on delete set null,
  status          text not null default 'active',
  branding        jsonb not null default '{}'::jsonb,
  vocabulary      jsonb not null default '{}'::jsonb,
  instruments     jsonb not null default '[]'::jsonb,
  published       boolean not null default false,
  created_at      timestamptz not null default now()
);

create table if not exists public.universe_configs (
  id          serial primary key,
  universe    text not null,
  version     text not null default '1.0.0',
  label       text not null,
  summary     text,
  status      text not null default 'preview',
  instruments jsonb not null default '[]'::jsonb,
  sections    jsonb not null default '[]'::jsonb,
  vocabulary  jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  unique (universe, version)
);

create table if not exists public.projects (
  id           serial primary key,
  workspace_id integer references public.workspaces(id) on delete cascade,
  universe     text not null default 'portefeuille',
  title        text not null,
  slug         text,
  status       text not null default 'active',
  starts_at    timestamptz,
  ends_at      timestamptz,
  created_at   timestamptz not null default now()
);

create table if not exists public.relations (
  id          serial primary key,
  from_type   text not null,
  from_id     integer not null,
  to_type     text not null,
  to_id       integer not null,
  relation    text not null default 'collaborateur',
  status      text not null default 'active',
  permissions jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create table if not exists public.space_permissions (
  id           serial primary key,
  workspace_id integer not null references public.workspaces(id) on delete cascade,
  subject_type text not null,
  subject_id   integer not null,
  scope        text not null default 'view',
  resources    jsonb not null default '{}'::jsonb,
  note         text,
  expires_at   timestamptz,
  created_at   timestamptz not null default now()
);

create table if not exists public.publications (
  id           serial primary key,
  workspace_id integer not null references public.workspaces(id) on delete cascade,
  project_id   integer references public.projects(id) on delete set null,
  slug         text,
  kind         text not null default 'page',
  title        text not null,
  summary      text,
  content      jsonb not null default '{}'::jsonb,
  visibility   text not null default 'workspace',
  published_at timestamptz,
  created_at   timestamptz not null default now()
);

create table if not exists public.agenda_entries (
  id              serial primary key,
  subject_user_id text not null,
  workspace_id    integer references public.workspaces(id) on delete cascade,
  project_id      integer references public.projects(id) on delete cascade,
  title           text not null,
  starts_at       timestamptz,
  ends_at         timestamptz,
  location        text,
  visibility      text not null default 'private',
  source          text not null default 'manual',
  source_id       integer,
  created_at      timestamptz not null default now()
);

create index if not exists idx_identities_user      on public.identities(user_id);
create index if not exists idx_organizations_owner  on public.organizations(owner_user_id);
create index if not exists idx_activities_user     on public.activities(user_id);
create index if not exists idx_workspaces_owner     on public.workspaces(owner_user_id);
create index if not exists idx_projects_workspace   on public.projects(workspace_id);
create index if not exists idx_relations_from       on public.relations(from_type, from_id);
create index if not exists idx_relations_to         on public.relations(to_type, to_id);
create index if not exists idx_grants_workspace     on public.space_permissions(workspace_id);
create index if not exists idx_publications_space   on public.publications(workspace_id);
create index if not exists idx_agenda_user          on public.agenda_entries(subject_user_id, starts_at);

-- ------------------------------- RLS --------------------------------------
alter table public.identities         enable row level security;
alter table public.organizations      enable row level security;
alter table public.activities         enable row level security;
alter table public.workspaces         enable row level security;
alter table public.universe_configs   enable row level security;
alter table public.projects           enable row level security;
alter table public.relations          enable row level security;
alter table public.space_permissions   enable row level security;
alter table public.publications       enable row level security;
alter table public.agenda_entries     enable row level security;

do $$
declare t text;
begin
  foreach t in array array['identities','activities']
  loop
    execute format('drop policy if exists owners_manage_%1$s on %1$I', t);
    execute format(
      'create policy owners_manage_%1$s on %1$I for all to authenticated using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id)',
      t);
  end loop;
end $$;

-- Actual owner columns and workspace-scoped records.
do $$
declare t text;
begin
  foreach t in array array['organizations','workspaces']
  loop
    execute format('drop policy if exists owners_manage_%1$s on public.%1$I', t);
    execute format('create policy owners_manage_%1$s on public.%1$I for all to authenticated using (owner_user_id = auth.uid()::text) with check (owner_user_id = auth.uid()::text)', t);
  end loop;
  foreach t in array array['projects','publications']
  loop
    execute format('drop policy if exists owners_manage_%1$s on public.%1$I', t);
    execute format('create policy owners_manage_%1$s on public.%1$I for all to authenticated using (exists (select 1 from public.workspaces w where w.id = %1$I.workspace_id and w.owner_user_id = auth.uid()::text)) with check (exists (select 1 from public.workspaces w where w.id = %1$I.workspace_id and w.owner_user_id = auth.uid()::text))', t);
  end loop;
end $$;
drop policy if exists owners_manage_agenda_entries on public.agenda_entries;
create policy owners_manage_agenda_entries on public.agenda_entries for all to authenticated
using (subject_user_id = auth.uid()::text)
with check (subject_user_id = auth.uid()::text and (workspace_id is null or exists (select 1 from public.workspaces w where w.id=agenda_entries.workspace_id and w.owner_user_id=auth.uid()::text)));

-- Catalogue des univers : lecture publique.
drop policy if exists public_read_universe_configs on universe_configs;
create policy public_read_universe_configs on universe_configs
  for select to anon, authenticated using (true);

-- Espaces publiés : lecture publique (le contenu reste filtré par visibilité).
drop policy if exists public_read_workspaces on workspaces;
create policy public_read_workspaces on workspaces
  for select to anon, authenticated using (published = true);

-- Publications publiques uniquement.
drop policy if exists public_read_publications on publications;
create policy public_read_publications on publications
  for select to anon, authenticated
  using (
    visibility = 'public' and kind not in ('booking-offer','shop-resource','journal-draft','project-intake')
    and exists (select 1 from public.workspaces w where w.id = publications.workspace_id and w.published = true)
  );

-- Entrées d’agenda publiques uniquement.
drop policy if exists public_read_agenda on agenda_entries;
create policy public_read_agenda on agenda_entries
  for select to anon, authenticated
  using (
    visibility = 'public'
    and exists (select 1 from public.workspaces w where w.id = agenda_entries.workspace_id and w.published = true)
  );

-- Projets publiés.
drop policy if exists public_read_projects on projects;
create policy public_read_projects on projects
  for select to anon, authenticated
  using (
    status = 'published'
    and exists (select 1 from public.workspaces w where w.id = projects.workspace_id and w.published = true)
  );

-- Relations : lecture par les parties concernées.
drop policy if exists parties_read_relations on relations;
create policy parties_read_relations on relations
  for select to authenticated
  using (
    exists (
      select 1 from public.identities i
      where i.user_id = auth.uid()::text
        and ((relations.from_type = 'user' and relations.from_id = i.id)
          or (relations.to_type = 'user' and relations.to_id = i.id))
    )
  );

-- Permissions d’espace : lecture par le bénéficiaire ou le propriétaire de l’espace.
drop policy if exists grantees_read_space_permissions on space_permissions;
create policy grantees_read_space_permissions on space_permissions
  for select to authenticated
  using (
    exists (
      select 1 from public.identities i
      where i.user_id = auth.uid()::text and space_permissions.subject_type = 'user' and i.id = space_permissions.subject_id
    )
    or exists (
      select 1 from public.workspaces w
      where w.id = space_permissions.workspace_id and w.owner_user_id = auth.uid()::text
    )
  );

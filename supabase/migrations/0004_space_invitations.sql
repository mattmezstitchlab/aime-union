-- =====================================================================
-- UNION — migration 0004 : invitations d’espace (collaborateurs)
-- Invitation révocable et expirable, sans partage d’e-mail en clair.
-- =====================================================================

create table if not exists public.space_invitations (
  id          serial primary key,
  workspace_id integer not null references public.workspaces(id) on delete cascade,
  email       text not null,
  scope       text not null default 'view',
  token       text not null unique,
  invited_by  text,
  note        text,
  status      text not null default 'pending',
  expires_at  timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists idx_space_invitations_workspace on public.space_invitations(workspace_id);
create index if not exists idx_space_invitations_email on public.space_invitations(email);

alter table public.space_invitations enable row level security;

drop policy if exists owners_manage_space_invitations on space_invitations;
create policy owners_manage_space_invitations on space_invitations
  for all to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = space_invitations.workspace_id
        and (w.owner_user_id = auth.uid()::text
             or exists (
               select 1 from public.relations r
               where r.to_type = 'workspace'
                 and r.to_id = w.id
                 and r.status = 'active'
                 and r.from_type = 'user'
                 and r.from_id in (select id from public.identities where user_id = auth.uid()::text)
                 and r.permissions->>'scope' = 'manage'
             ))
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = space_invitations.workspace_id
        and (w.owner_user_id = auth.uid()::text
             or exists (
               select 1 from public.relations r
               where r.to_type = 'workspace'
                 and r.to_id = w.id
                 and r.status = 'active'
                 and r.from_type = 'user'
                 and r.from_id in (select id from public.identities where user_id = auth.uid()::text)
                 and r.permissions->>'scope' = 'manage'
             ))
    )
  );

-- Les invitations ne sont PAS lisibles par le client : leur lecture et leur
-- acceptation passent par l’API, qui compare l’adresse de l’invitation à
-- l’adresse du compte authentifié (JWT). Aucune politique de lecture n’est
-- ouverte au rôle public : le secret reste le jeton d’invitation.

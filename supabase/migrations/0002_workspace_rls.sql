-- =====================================================================
-- UNION — migration 0002 : espace de travail, prestataires etRLS
-- (à appliquer après 0001 sur une base existante)
-- =====================================================================

alter table public.members             enable row level security;
alter table public.providers           enable row level security;
alter table public.provider_missions   enable row level security;
alter table public.documents           enable row level security;
alter table public.wedding_messages    enable row level security;

drop policy if exists providers_read_own_membership on members;
create policy providers_read_own_membership on members
  for select to authenticated
  using (auth.uid()::text = user_id);

drop policy if exists providers_manage_own_profile on providers;
create policy providers_manage_own_profile on providers
  for all to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

drop policy if exists public_read_providers on providers;
create policy public_read_providers on providers
  for select to anon, authenticated
  using (published = true);

-- Les documents partagés « provider » sont lisibles par les prestataires
-- membres du mariage ; le reste reste réservé à l’équipe.
drop policy if exists providers_read_shared_documents on documents;
create policy providers_read_shared_documents on documents
  for select to authenticated
  using (
    visibility in ('provider', 'public')
    or exists (
      select 1 from public.members m
      where m.wedding_id = documents.wedding_id
        and m.user_id = auth.uid()::text
        and m.status <> 'revoked'
    )
  );

-- Les messages « providers » sont lisibles par l’équipe et les prestataires.
drop policy if exists providers_read_shared_messages on wedding_messages;
create policy providers_read_shared_messages on wedding_messages
  for select to authenticated
  using (
    visibility in ('providers', 'public')
    or exists (
      select 1 from public.members m
      where m.wedding_id = wedding_messages.wedding_id
        and m.user_id = auth.uid()::text
        and m.status <> 'revoked'
    )
  );

-- Un prestataire ne lit que ses propres missions.
drop policy if exists providers_read_own_missions on provider_missions;
create policy providers_read_own_missions on provider_missions
  for select to authenticated
  using (
    provider_user_id = auth.uid()::text
    or exists (
      select 1 from public.members m
      where m.wedding_id = provider_missions.wedding_id
        and m.user_id = auth.uid()::text
        and m.role = 'owner'
        and m.status <> 'revoked'
    )
  );

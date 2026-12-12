-- =====================================================================
-- AIME ONE — Univers « Mariage »
-- Politiques RLS à appliquer sur le projet Supabase (SQL Editor).
-- À exécuter UNE SEULE FOIS : le partage d'instance reste en sécurité
-- côté serveur tant que RLS n'est pas activé.
-- =====================================================================

-- 1. Isolation : chaque ligne appartient à un couple (user_id).
alter table weddings      enable row level security;
alter table sections     enable row level security;
alter table guests       enable row level security;
alter table guest_tables enable row level security;
alter table schedule_items enable row level security;
alter table tasks        enable row level security;
alter table budget_items enable row level security;
alter table faqs         enable row level security;
alter table inspirations enable row level security;
alter table messages     enable row level security;
alter table media        enable row level security;

-- 2. Politique propriétaire : lecture/écriture des mariés sur leurs lignes.
drop policy if exists owners_manage_weddings on weddings;
create policy owners_manage_weddings on weddings
  for all to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

do $$
declare t text;
begin
  foreach t in array array['sections','guests','guest_tables','schedule_items','tasks','budget_items','faqs','inspirations','messages','media']
  loop
    execute format('drop policy if exists owners_manage_%1$s on %1$I', t);
    execute format(
      'create policy owners_manage_%1$s on %1$I for all to authenticated using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id)',
      t
    );
  end loop;
end $$;

-- 3. Lecture publique limitée aux mariages publiés (mini-site + RSVP).
--    Le rôle « anon » n'a aucun droit d'écriture sur les données des mariés.
drop policy if exists public_read_published on sections;
create policy public_read_published on sections
  for select to anon, authenticated
  using (
    enabled = true
    and exists (
      select 1 from weddings w
      where w.id = sections.wedding_id and w.published = true
    )
  );

drop policy if exists public_read_published on faqs;
create policy public_read_published on faqs
  for select to anon, authenticated
  using (
    exists (
      select 1 from weddings w
      where w.id = faqs.wedding_id and w.published = true
    )
  );

drop policy if exists public_read_published on schedule_items;
create policy public_read_published on schedule_items
  for select to anon, authenticated
  using (
    exists (
      select 1 from weddings w
      where w.id = schedule_items.wedding_id and w.published = true
    )
  );

-- 4. Réponses publiques : insertion uniquement, et jamais de lecture.
--    La lecture et la mise à jour passent par l'API (clé service role),
--    qui vérifie le jeton d'invitation personnel.
drop policy if exists public_insert_guests on guests;
create policy public_insert_guests on guests
  for insert to anon, authenticated
  with check (
    exists (
      select 1 from weddings w
      where w.id = guests.wedding_id and w.published = true
    )
  );

drop policy if exists public_insert_messages on messages;
create policy public_insert_messages on messages
  for insert to anon, authenticated
  with check (
    exists (
      select 1 from weddings w
      where w.id = messages.wedding_id and w.published = true
    )
  );

-- 5. Médias : servis par l'API (/api/media) qui contrôle la publication.
drop policy if exists public_read_media on media;
create policy public_read_media on media
  for select to anon, authenticated
  using (
    exists (
      select 1 from weddings w
      where w.id = media.wedding_id and w.published = true
    )
  );

-- 6. Nettoyage : les politiques de lecture publique sont inutiles pour
--    « messages » (jamais listés publiquement) — on retire toute lecture anon.
drop policy if exists public_read_messages on messages;

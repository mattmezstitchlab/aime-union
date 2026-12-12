# Schéma de l’univers « Mariage »

## Entités

| Table | Rôle | Clé | Propriétaire |
| --- | --- | --- | --- |
| `weddings` | Instance d’univers (le mariage) | `id` | `user_id` |
| `sections` | Blocs de contenu du mini-site | `id` | `wedding_id` + `user_id` |
| `guests` | Participants et réponses RSVP | `id` | `wedding_id` + `user_id` |
| `guest_tables` | Unités de placement (tables) | `id` | `wedding_id` + `user_id` |
| `schedule_items` | Programme horodaté | `id` | `wedding_id` + `user_id` |
| `tasks` | Check-list | `id` | `wedding_id` + `user_id` |
| `budget_items` | Ledger de coûts | `id` | `wedding_id` + `user_id` |
| `faqs` | Questions fréquentes | `id` | `wedding_id` + `user_id` |
| `inspirations` | Références (collections / moodboard) | `id` | `wedding_id` + `user_id` |
| `messages` | Messages des participants | `id` | `wedding_id` + `user_id` |
| `media` | Assets binaires de repli | `id` | `wedding_id` + `user_id` |

## Relations (clés étrangères)

```
weddings (id)
  ├── sections.wedding_id            → weddings.id
  ├── guests.wedding_id              → weddings.id
  ├── guest_tables.wedding_id        → weddings.id
  ├── schedule_items.wedding_id      → weddings.id
  ├── tasks.wedding_id               → weddings.id
  ├── budget_items.wedding_id        → weddings.id
  ├── faqs.wedding_id                → weddings.id
  ├── inspirations.wedding_id        → weddings.id
  ├── messages.wedding_id            → weddings.id
  └── media.wedding_id               → weddings.id

guests.table_id → guest_tables.id   (ON DELETE SET NULL)
guests.token    → secret personnel RSVP (unique par mariage)
weddings.slug   → identifiant public (unique par couple)
```

## Index recommandés

```sql
create index if not exists idx_guests_wedding on guests(wedding_id);
create index if not exists idx_guests_token on guests(wedding_id, token);
create index if not exists idx_sections_wedding on sections(wedding_id, sort_order);
create index if not exists idx_sched_wedding on schedule_items(wedding_id, sort_order);
create index if not exists idx_messages_wedding on messages(wedding_id, created_at desc);
create index if not exists idx_media_wedding on media(wedding_id);
```

## Correspondance avec les rôles universels

| Rôle AIME ONE | Table(s) | Note |
| --- | --- | --- |
| `identity` | `weddings` | Source de vérité : prénoms, date, lieu, thème, publication. |
| `attendee-records` | `guests` | Le `token` est une extension du domaine : secret d’invitation. |
| `capacity-allocation` | `guest_tables` | `capacity` est générique (unités, places, sessions). |
| `time-ordered-program` | `schedule_items` | `start_time`/`end_time` sont des chaînes libres (HH:MM). |
| `cost-ledger` | `budget_items` | `planned`/`actual`/`paid`. |
| `checklist` | `tasks` | `category`, `due_date`, `priority`. |
| `curated-references` | `inspirations` | Partagée par `collections` et `moodboard`. |
| `structured-content-blocks` | `sections` | `content` en `jsonb`, libre par univers. |
| `binary-assets` | `media` (+ bucket `wedding-media`) | Repli lorsque le stockage public n’est pas accessible. |
| `visibility-lifecycle` | `weddings.published` | `draft` par défaut. |

## Ce qui n’est PAS dans le schéma

- Aucune donnée de démonstration codée en dur : le contenu de démonstration vit
  uniquement dans `scripts/demo-content.mjs` et n’est jamais injecté par l’API.
- Aucune colonne spécifique non documentée : `meal`, `allergies`, `song_request`
  sont des extensions de l’univers Mariage sur `attendees` (elles restent dans le
  noyau générique car un banquet, un gala ou un dîner d’entreprise les réutilisent).

# Instruments universels — contrats

Chaque instrument est décrit par un rôle générique (`contractRole`) : il peut être
réutilisé dans un autre univers sans importer le vocabulaire du mariage.

| Instrument | `contractRole` | Entité | Rôle générique | Dépend de |
| --- | --- | --- | --- | --- |
| `editor` | `structured-content-blocks` | `sections` | Blocs de contenu structurés, ordonnables et activables | identité, médias |
| `mini-site` | `published-web-rendering` | `sections` | Rendu web public, partageable | identité, éditeur, programme |
| `themes` | `design-parameters` | `weddings` | Paramètres de design (palette, typographies, rayon) | jetons |
| `collections` | `curated-references` | `inspirations` | Références classées par catégorie | médias |
| `attendees` | `attendee-records` | `guests` | Fiches de participants, segmentées, exportables | identité |
| `rsvp` | `attendance-response` | `guests` | Réponse de présence, modifiable par jeton, agrégable | participants, identité |
| `seating` | `capacity-allocation` | `guest_tables` | Allocation de participants à des unités de capacité | participants |
| `schedule` | `time-ordered-program` | `schedule_items` | Programme horodaté | identité |
| `budget` | `cost-ledger` | `budget_items` | Ledger de coûts (prévu, engagé, réglé) | identité |
| `tasks` | `checklist` | `tasks` | Liste de tâches avec échéance et priorité | programme |
| `moodboard` | `visual-references` | `inspirations` | Références visuelles annotées | médias |
| `communication` | `templated-messages` | `weddings` | Messages génériques à partir de variables | identité, programme, participants |
| `messages` | `attendee-messages` | `messages` | Messages reçus des participants | participants |
| `publication` | `visibility-lifecycle` | `weddings` | Cycle de vie brouillon → publié | mini-site |
| `media` | `binary-assets` | `media` | Assets binaires téléversés et servis | — |

## Paramètres communs

| Paramètre | Type | Défaut | Description |
| --- | --- | --- | --- |
| `scope` | `string` | `wedding` | Portée d’isolation : toutes les lectures passent par `wedding_id` + `user_id`. |
| `visibility` | `draft \| published` | `draft` | Seuls les objets publiés sont exposés publiquement. |
| `tokenScope` | `string` | `guest` | Portée du jeton personnel (RSVP, lien d’invitation). |
| `mediaLimit` | `number` | `6 Mo` | Taille maximale d’un asset téléversé. |
| `derive` | `function` | `deriveSectionContent` | Fonction de dérivation : contenu representations autorisées. |

## Capacités communes

- `compose` / `reorder` / `activate` / `preview` — éditeur
- `render` / `publish` / `share` — mini-site & publication
- `respond` / `modify-with-token` / `aggregate` — RSVP
- `allocate` / `balance` / `export` — plan de table
- `plan` / `commit` / `settle` — budget
- `assign` / `due` / `complete` — tâches
- `render` / `copy` / `remind` — communication
- `receive` / `moderate` — messages
- `upload` / `serve` / `attach` — médias

## Frontières universel / domaine

| Universel (réutilisable tel quel) | Spécifique au mariage (dans l’univers) |
| --- | --- |
| `attendees`, `rsvp`, `seating`, `schedule`, `budget`, `tasks`, `moodboard`, `communication`, `messages`, `publication`, `media`, `editor`, `themes`, `collections`, `mini-site` | Vocabulaire des sections (`hero`, `story`, `registry`…), listes de mariage, menus/allergies, programme de cérémonie, type de réponse |

Les sections du mini-site sont **du contenu**, pas des instruments : un autre univers
peut déclarer ses propres blocs (`lineup`, `program`, `venue-map`…) sans modifier
le moteur.

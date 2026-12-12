# Architecture — Union (univers Mariage) / AIME ONE

## Principe

Union reste **un démonstrateur fonctionnel indépendant**. L’intégration AIME ONE est
une *extraction de contrats*, pas une migration : aucun instrument n’est déplacé
dans un moteur externe, aucun second moteur n’est créé.

```
┌──────────────────────────────────────────────────────────────────┐
│  AIME ONE (univers générique)                                    │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Univers « Mariage » — manifeste versionné                │  │
│  │  15 instruments · relations causales · tokens · i18n      │  │
│  └────────────────────────────────────────────────────────────┘  │
└───────────────▲──────────────────────────────────────────────────┘
                │ contrat (contractRole) — réutilisable
┌───────────────┴──────────────────────────────────────────────────┐
│  Union — application complète (React + Vercel Functions)         │
│                                                                  │
│   presentation   src/pages, src/components                       │
│   couche noyau   src/lib/universe.ts (instruments, relations)    │
│   contrat API    api/*.js  (site · studio · upload · media)      │
│   persistance    Supabase (Postgres + Auth + Storage)            │
└──────────────────────────────────────────────────────────────────┘
```

## Trois couches

### 1. Noyau générique (`src/lib/universe.ts`)

- `INSTRUMENTS` : 15 instruments, chacun avec un `contractRole` neutre.
- `RELATIONS` : graphe de causalité (origine → représentation).
- `deriveSectionContent()` : fonction de dérivation, seule règle qui fait
  dépendre une représentation d’une autre donnée.
- `UNIVERSE_MANIFEST` : manifeste versionné installable.

Aucun mot du vocabulaire du mariage n’apparaît dans un `contractRole`
(`structured-content-blocks`, `attendee-records`, `cost-ledger`…).

### 2. Règles du domaine Mariage

- Les 12 sections du mini-site (`hero`, `story`, `registry`, `guestbook`…).
- Les champs métier des participants : `meal`, `allergies`, `song_request`,
  `is_vip`, `group_name`.
- Le vocabulaire de l’interface (libellés français).

Ces règles vivent dans le **contenu** (`sections.content` en `jsonb`), jamais dans
le noyau : un autre univers déclare ses propres blocs sans toucher au moteur.

### 3. Application

- `api/studio.js` : API d’administration, cloisonnée par `user_id` + `wedding_id`.
- `api/site.js` : API publique (mini-site, RSVP, livre d’or), avec contrôle de
  publication et de jeton.
- `src/components/SiteRenderer.tsx` : rendu du mini-site, alimenté par les
  contenus dérivés.
- `src/components/ContentEditor.tsx` : éditeur générique de blocs, piloté par la
  forme du `jsonb` (aucun cas particulier par section).

## Ce qui est universel, ce qui ne l’est pas

| Universel | Domaine Mariage |
| --- | --- |
| éditeur de blocs, mini-site, thèmes, collections, participants, RSVP, plan de table, programme, budget, tâches, moodboard, communication, messages, publication, médias | les 12 blocs de section, les champs `meal` / `allergies` / `song_request`, les libellés, les modèles de messages |

## Cycle de vie d’un instrument

1. **Extraction** — le code est-il réutilisable sans changer de vocabulaire ?
2. **Contrat** — `contractRole`, champs, paramètres, capacités, dépendances.
3. **Manifeste** — ajout dans `INSTRUMENTS` + `aime-one/universe/manifest.json`.
4. **Relations** — déclaration dans `RELATIONS` (propagation `derived`,
   `explicit` ou `aggregated`).
5. **Tests** — `scripts/test-aime-one.mjs` valide l’intégrité du manifeste et
   les règles de propagation.

## Non-régression

- 5 thèmes, 12 sections, 15 ateliers : vérifiés par les tests automatisés.
- La direction artistique (tokens dans `aime-one/tokens.json`) est la référence.
- Sauvegarde de la version stable : tag Git `v1.0.0-union` et branche
  `backup/pre-aime-one`.

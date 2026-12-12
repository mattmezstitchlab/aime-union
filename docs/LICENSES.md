# Licences et droits de redistribution

## Code du projet

MIT — voir `LICENSE` à la racine du dépôt.

Copyright (c) 2026 Union — l’atelier de mariage.

## Dépendances

| Dépendance | Licence | Usage |
| --- | --- | --- |
| `react`, `react-dom` | MIT | rendu |
| `react-router-dom` | MIT | navigation |
| `vite` | MIT | build |
| `typescript` | Apache-2.0 | typage |
| `tailwindcss` | MIT | styles |
| `framer-motion` | MIT | animations |
| `lucide-react` | ISC | icônes |
| `@supabase/supabase-js` | MIT | client Postgres/Auth/Storage |
| `wrangler` (dev) | Apache-2.0 / MIT | déploiement Cloudflare |

## Polices

| Police | Licence | Source |
| --- | --- | --- |
| Archivo | SIL Open Font License 1.1 | Google Fonts |
| Archivo Narrow | SIL Open Font License 1.1 | Google Fonts |
| Inter Tight | SIL Open Font License 1.1 | Google Fonts |

Les polices sont chargées à distance depuis Google Fonts : aucun binaire n’est
embarqué dans le dépôt. La OFL 1.1 autorise l’incorporation et la redistribution
(y compris commerciale) avec conservation de la mention de licence.

## Images

Les visuels de démonstration (`public/images/*.jpg`) ont été **générés** pour ce
projet (modèles d’image) : ils sont fournis comme espace réservé et peuvent être
remplacés librement par les photos du couple. Aucune image tierce sous licence
commerciale n’est redistribuée.

## Icône

`public/favicon.svg` est une création originale du projet (MIT).

## Contenu de démonstration

Les textes du mariage de démonstration (« Camille & Étienne ») sont fictifs et
écrits pour ce dépôt. Ils sont isolés dans `scripts/demo-content.mjs` et ne sont
jamais injectés dans un projet réel.

## Paquet de contribution AIME ONE

| Élément | Licence |
| --- | --- |
| `aime-one/universe/manifest.json` | MIT |
| `aime-one/universe/schema.md`, `aime-one/iniverse/rls.sql` | MIT |
| `aime-one/instruments.md` | MIT |
| `aime-one/tokens.json` | MIT (dérivé des jetons du projet) |
| `aime-one/translations/*.json` | MIT |

Ces fichiers sont réutilisables et modifiables librement dans un autre univers
AIME ONE, y compris à usage commercial, sous réserve de conserver la mention de
licence.

## Services tiers

- **Supabase** : base de données, authentification, stockage (hébergés sur un projet
  Supabase dédié à cette application).
- **Google Fonts** : chargement des polices (voir section Polices).
- **Vercel** / **Cloudflare Pages** : hébergement du front et des fonctions.

Les conditions d’utilisation de ces services s’appliquent séparément ; le présent
document ne les remplace pas.

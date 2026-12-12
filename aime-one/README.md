# AIME ONE — Univers « Mariage »

Contribution AIME ONE extraite de **Union — l’atelier de mariage**.

> Union reste un démonstrateur fonctionnel **indépendant** : aucune de ces
> modifications n’ajoute de dépendance à un moteur externe, ne crée pas de second
> moteur et ne dégrade pas l’expérience de mariage.

---

## Contenu du paquet

| Fichier | Rôle |
| --- | --- |
| `universe/manifest.json` | Manifeste versionné et installable de l’univers « Mariage » (id, version, instruments, relations, tokens, traductions, tests, dépendances) |
| `universe/schema.md` | Schéma des entités, clés étrangères, index et correspondance avec les rôles universels AIME ONE |
| `universe/rls.sql` | Politiques RLS prêtes à l’emploi (isolation par propriétaire, publication, médias) |
| `instruments.md` | Contrat de chaque instrument : rôle générique, champs, paramètres, dépendances, capacités |
| `tokens.json` | Jetons graphiques (couleurs, typographie, grille, rayons, mouvement, thèmes) |
| `translations/fr.json` | Catalogue de chaînes source (français) |
| `translations/en.json` | Catalogue de chaînes proposé (anglais) |

## Installation dans AIME ONE

1. Copier le dossier `aime-one/` dans le dépôt du moteur AIME ONE.
2. Enregistrer l’univers :

```js
import universe from './aime-one/universe/manifest.json';
aimeOne.registerUniverse(universe);
```

3. Le moteur dispose alors des 15 instruments réutilisables, des relations causales,
   des jetons et des catalogues de traduction.

## Principes dContribution

1. **Un instrument = un rôle générique.** Aucun instrument ne contient de vocabulaire
   de mariage dans son contrat (`contractRole`). « Invités » est un instrument
   `attendees` : il sert aussi bien à un gala, unBirthday qu’un mariage.
2. **Un seul moteur.** Les instruments d’AIME ONE s’appuient sur les composants
   React et les routes déjà présentes dans Union ; ils ne créent pas de moteur
   parallèle.
3. **Les données de l’univers sont séparées des règles universelles.** Les tables
   portent `user_id` + `wedding_id` : le noyau AIME ONE n’a jamais à connaître
   l’existence d’un mariage.
4. **Versionnement.** Le manifeste suit le semver. Une évolution incompatible
   (champ renommé, relation supprimée) ⇒ version majeure de l’univers.
5. **Réutilisation mesurable.** Chaque instrument expose ses capacités et ses
   relations ; les tests vérifient l’intégrité du manifeste.

## Ce que Union apporte à AIME ONE

- 15 instruments éprouvés sur un cas réel complet (24 invités, RSVP, plan de table, budget…).
- Un moteur de **causalité** : les représentations autorisées se recalculent à la lecture
  (`src/lib/universe.ts` → `deriveSectionContent`, `RELATIONS`).
- Une **direction artistique** complète et documentée (`tokens.json`), réutilisable par
  tout autre univers.
- Une **discipline de sécurité** : isolation par mariage, brouillons privés, RSVP par
  jeton personnel, données sensibles (allergies) jamais exposées publiquement.
- Une **base de tests automatisés** (`scripts/test-aime-one.mjs`).

## Tests

```bash
npm run test:aime-one        # 30 contrôles : sécurité, isolation, causalité, manifeste
```

Les résultats sont archivés dans `docs/test-results.json` et repris dans
`docs/SECURITY.md`.

## Réutiliser un instrument dans un autre univers

Exemple : un univers « Festival » veut réutiliser `attendees` + `rsvp` + `communication`.

```js
const attendees = aimeOne.instrument('attendees');
attendees.configure({ partySizeMax: 4, tokenScope: 'event' });
```

Le contrat reste identique ; seuls le vocabulaire et les rendus changent.

## Licence

Code : MIT (voir `LICENSE` à la racine du dépôt).
Jetons et traductions : CC0 / MIT, réutilisables librement.

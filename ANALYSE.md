# Analyse du site UNION — potentiel et nettoyage

*Analyse réalisée le 15 décembre 2026 sur la branche `arena/d6015ecc-aime-union`.*

---

## 1. Vue d'ensemble

**UNION** est un « atelier universel » : un seul moteur, un seul compte, plusieurs espaces.
Douze univers configurés (mariage, professionnel, portfolio, artiste, association, culture,
territoire, entreprise, tourisme, événement, personnel, personnalisé), chacun avec un atelier
privé et une vitrine publique éditable.

**Stack** : React 19 · Vite 7 · Tailwind CSS 4 · TypeScript · Supabase (Postgres + Auth + RLS) ·
Cloudflare Pages + Pages Functions.

**État actuel vérifié** : le build passe (`tsc -b && vite build`, 2 253 modules), le site
fonctionne. Mais le dépôt traîne un poids mort considérable et quelques bugs réels.

---

## 2. Le potentiel — ce qui est bon et à garder

| Atout | Détail |
|---|---|
| **Vision produit claire** | « Un seul moteur, un seul compte, plusieurs espaces » — les 12 univers sont des configurations, pas des forks. C'est la bonne architecture. |
| **API bien conçue** | Handlers Vercel-style dans `api/` réutilisés tels quels via un adaptateur Cloudflare (`functions/api/[route].js`). Source unique de vérité, 9 routes, aucune duplication. |
| **Sécurité pensée** | 5 migrations Supabase avec RLS, permissions par espace (jamais d'accès global), service role uniquement côté serveur. Aucun secret en clair dans le repo (vérifié par `check-release.mjs`). |
| **Recette automatisée** | 66 tests d'intégration (inscription, RSVP, isolation entre mariages…) — tous verts au 12/12 selon `docs/recette-results.json`. |
| **Direction artistique** | Éditoriale monochrome cohérente (grotesque uppercase, filets, repères `[07]`), identité forte. |
| **Documentation** | README + 13 fichiers dans `docs/` (architecture, déploiement, sécurité, univers…). Rare et précieux. |
| **Code sain en général** | Zéro `console.log` / `TODO` dans `src/` et `api/`, TypeScript strict, build propre. |

**Le cœur du produit est solide.** Les problèmes sont ailleurs : dans tout ce qui entoure le code.

---

## 3. Les problèmes — par priorité

### 🔴 P0 — Poids mort massif (~120 Mo inutiles)

| Élément | Poids | Problème |
|---|---|---|
| **30 PNG à la racine** | ~65 Mo | Images brutes générées par ChatGPT (« Image ChatGPT 13 déc. 2026… »), commitées dans git. **Aucune n'est référencée par le code.** Le dossier `.git` fait **110 Mo** à cause d'elles. |
| **`public/images/` : 18 PNG** | ~36 Mo | PNG de ~2 Mo chacun, **aucun référencé** dans `src/`, `api/`, `scripts/` ou `index.html`. Ils sont copiés dans `dist/` → **le site déployé fait 40 Mo au lieu de ~2 Mo**. Seuls ~10 JPG sont réellement utilisés. |
| **`aime-union-modeles/`** | 17 Mo, 207 fichiers | Prototypes abandonnés : deux copies `agon-agent_1-*`, un autre projet complet (`candencemariage/` avec son `server/`, `shared/`…), et une copie partielle de `src/` (9 fichiers, dont des doublons de composants actuels). Pollue aussi le lint. |

**Conséquence directe** : chaque clone, chaque déploiement, chaque build paie ce poids.
C'est le premier chantier de nettoyage — gain immédiat : **-120 Mo** sur le repo,
**-38 Mo** sur le site déployé.

### 🔴 P0 — Bugs réels (pas juste du style)

- **Hooks appelés conditionnellement** dans `src/pages/studio/Tables.tsx:22` et
  `src/pages/studio/Tasks.tsx:22` (`useMemo` après un early return). C'est un bug React
  classique : si l'ordre des hooks change entre deux rendus, crash ou état corrompu.
- **`setState` synchrone dans `useEffect`** (~10 occurrences, surtout dans les contexts) :
  rendus en cascade, boucles potentielles, performances dégradées.

### 🟠 P1 — Outillage cassé

- **`npm run test:local` plante** : `scripts/check-release.mjs:101` fait
  `fs.readdirSync('.github/workflows')` sans vérifier que le dossier existe → `ENOENT`
  non catché, le script crashe au lieu de rapporter un échec propre. Le dossier
  `.github/workflows` n'existe d'ailleurs pas (le script attend ≥ 3 workflows GitHub Actions).
  Résultat : `test:local` et `test:all` sont inutilisables.
- **Lint : 64 erreurs** (`npm run lint`). Une partie vient de `aime-union-modeles/`
  (qui ne devrait pas être linté), le reste du code réel : variables inutilisées
  (`aiOpen`, `setAiOpen`, `declinedPct`, `subtitle`, `Card`, `Select`), `any` explicites,
  violations `react-refresh`.
- **`vite.config.ts`** : `@ts-ignore` + bloc `catch {}` vide (erreurs lint), et import
  dynamique de `./.vite-source-tags.js` qui n'existe pas — code mort silencieux.

### 🟠 P1 — Code mort et restes de template

| Fichier | État |
|---|---|
| `src/App.css` | Vide (0 ligne), jamais importé |
| `src/assets/react.svg` | Logo Vite par défaut, jamais importé |
| `public/vite.svg` | Idem |
| `vercel.json` | Config Vercel **avec clés en clair** et variables `NEXT_PUBLIC_*` (convention Next.js, inutiles pour Vite). Le déploiement réel est Cloudflare (`wrangler.toml`). Deux configs = confusion. |
| `budget-prestataires-hors-ligne-invites.md` | Spec produit de 19 Ko à la racine → à déplacer dans `docs/` |
| `docs/*.json` | Artefacts de test générés (`recette-results.json`, `test-results.json`, `verification-securite.json`) commités → à gitignorer |

### 🟡 P2 — Performance

- **Bundle JS monolithique** : 896 Ko (246 Ko gzip) en **un seul chunk**. Les 13 pages
  `/studio` et 13 pages `/pro` sont chargées d'emblée, même pour un visiteur de la landing.
  → `React.lazy` sur les routes = gain immédiat et facile.
- **Images non optimisées** : les JPG réellement utilisés font 190–360 Ko chacun
  (12 images d'univers ≈ 2,4 Mo). Conversion WebP + redimensionnement = ÷3 facile.
- **`<a href>` au lieu de `<Link>`** (4 occurrences, ex. `Spaces.tsx`) : rechargements
  complets de page, perte de l'état SPA.
- `index.html` : canonical `https://union.example/` (placeholder), `og:url` relatif.

### 🟡 P2 — Structure et dette

- **Un seul commit** (« Add files via upload ») : aucun historique git, impossible de
  tracer les changements. À repartir sur des commits propres après nettoyage.
- **Pas de `.gitignore`** : `dist/`, `node_modules/`, `.env` non ignorés — risque de
  commit accidentel (et explique peut-être les PNG à la racine).
- **Confusion de nommage** : `src/lib/universe.ts` (321 lignes, manifest du *mariage*),
  `src/lib/universes.ts` (69 lignes, les *12 univers*), `src/lib/themes.ts` — trois
  fichiers quasi homonymes pour trois concepts différents.
- **4 contexts** (`Auth`, `Studio`, `Pro`, `Spaces`) avec chevauchements possibles —
  à auditer pour fusionner ce qui se recoupe.
- `aime-one/` (tokens, manifest, traductions) : design system référencé par le manifest
  mais pas consommé par le front — à clarifier : spec à garder ou à supprimer.

---

## 4. Plan de nettoyage proposé

### Étape 1 — Poids mort (gain : ~120 Mo)
1. Supprimer les 30 PNG de la racine (ou les déplacer hors du repo, dans un dossier de
   matière première non versionné).
2. Supprimer `aime-union-modeles/` en entier (prototypes abandonnés).
3. Supprimer les 18 PNG inutilisés de `public/images/` (garder les ~10 JPG utilisés).
4. Ajouter un `.gitignore` (`node_modules/`, `dist/`, `.env*`, `*.png` à la racine…).
5. Réécrire l'historique git (`git filter-repo`) pour purger les PNG du passé — le `.git`
   de 110 Mo redeviendra quelques Mo.

### Étape 2 — Bugs et lint (gain : stabilité)
6. Corriger les hooks conditionnels (`Tables.tsx`, `Tasks.tsx`).
7. Remplacer les `setState` dans `useEffect` par des patterns propres.
8. Supprimer le code mort (`App.css`, `react.svg`, `vite.svg`, variables inutilisées).
9. Exclure `aime-union-modeles/` du lint (ou le supprimer, étape 1) puis viser 0 erreur.

### Étape 3 — Outillage
10. Corriger `check-release.mjs` (garde `existsSync` avant `readdirSync`) et créer les
    workflows GitHub Actions attendus — ou assouplir le check.
11. Supprimer `vercel.json` (ou le réduire au strict nécessaire sans clés en clair).
12. Déplacer la spec budget dans `docs/`, gitignorer les JSON de résultats.

### Étape 4 — Performance
13. Code-splitting par route (`React.lazy`) : le bundle initial peut chuter de ~900 Ko à ~200 Ko.
14. Optimiser les images (WebP, dimensions adaptées, `loading="lazy"`).
15. Remplacer les `<a href>` internes par `<Link>`.

### Étape 5 — Structure
16. Renommer/clarifier `universe.ts` vs `universes.ts` vs `themes.ts`.
17. Auditer les 4 contexts pour fusionner les chevauchements.
18. Repartir sur des commits git propres et atomiques.

---

## 5. Conclusion

Le produit a **un vrai potentiel** : architecture « un moteur, douze univers » cohérente,
API propre, sécurité pensée, recette automatisée, identité forte. Rien de tout cela n'est
à jeter.

Mais le dépôt est **noyé sous ~120 Mo de fichiers inutiles** (images brutes, prototypes,
PNG non référencés), l'outillage de vérification **plante**, le lint affiche **64 erreurs**
dont **2 bugs React réels**, et le site déployé pèse **40 Mo** pour ~2 Mo d'utile.

**Priorité absolue : l'étape 1 (poids mort).** C'est 80 % du problème, en une seule passe,
sans aucun risque pour le code. Les étapes 2 et 3 suivent naturellement.

*Prêt à exécuter le nettoyage — dis-moi par quelle étape commencer.*

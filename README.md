# Union — l'atelier de mariage

Mini-site de mariage, RSVP, liste d'invités, plan de table, programme, budget et studio de
communication : **Union** rassemble tout ce dont un couple a besoin, du premier *save the date* au
dernier merci.

L'interface suit une direction artistique éditoriale monochrome : grotesque uppercase, grille de
filets, angles vifs, repères d'index `[07]`.

---

## Accueil universel

La page d’accueil est **universelle** : signature « Tout commence par un lien. »,
mosaïque éditoriale des 12 univers (Mariage, Professionnel, Portfolio, Artiste,
Association, Culture, Territoire, Entreprise, Tourisme, Événement, Personnel,
Personnalisé), chaque carte menant au parcours correspondant. La landing
historique **Mariage** est conservée à liquidée à `/mariage`.

- Connexion : la destination choisie est respectée (`?next=/pro`), sinon `/espaces`.
- **Mes espaces** (`/espaces`) : espaces possédés ou rejoints, création, changement
  d’espace actif, invitation de collaborateur.
- UNION PRO : navigation contextuelle selon l’univers de l’espace actif.
- Vitrine : édition visuelle (textes, images, listes, sections, couleurs) — aucun JSON.

## Les douze univers

| Univers | Atelier privé | Vitrine |
| --- | --- | --- |
| Mariage | 13 ateliers (clients, missions, Jour J, budget…) | Mini-site 12 sections |
| Professionnel | clients, missions, agenda, services, documents, collaborations, vitrine | Vitrine professionnelle |
| Portfolio | projets, études de cas, compétences & CV, candidatures privées, journal | Vitrine portfolio |
| Artiste | œuvres, prestations, dates, réservations, communication | Vitrine artiste |
| Association | membres, gouvernance, bénévoles, activités, besoins, ressources | Vitrine associative |
| Culture | programmation, artistes, lieux, publics, médiation | Vitrine culturelle |
| Territoire | cartographie, lieux, patrimoine, acteurs, commerces, tourisme | Portail territorial |
| Entreprise | équipe, clients, projets, services, documents | Site d’entreprise |
| Tourisme | hébergements, itinéraires, destinations, activités, demandes | Vitrine tourisme |
| Événement | participants, programme, intervenants, logistique, inscriptions | Programme public |
| Personnel | agenda, projets, documents, objectifs, organisation | *(interne, sans vitrine)* |
| Personnalisé | sélection libre d’instruments | Espace vierge |

> Détail : [`docs/UNIVERS.md`](docs/UNIVERS.md) — un seul moteur, douze configurations.

## Écosystème universel

Le mariage est le premier univers d’un écosystème de personnes, d’activités et
d’organisations connectées. **Un seul moteur, un seul compte, plusieurs espaces.**

- Une **identité** personnelle unique ; des **organisations**, **activités** et **espaces** indépendants.
- Les permissions dépendent de chaque espace et de chaque relation (jamais un accès global).
- Les **univers** sont des configurations de l’atelier : Mariage et Portfolio sont opérationnels, les
  autres sont annoncés « en préparation » — jamais comme livrés.
- Les **mini-sites universels** réutilisent l’éditeur du mariage : `/u/<slug>` pour chaque espace.
- Une future page d’accueil universelle : `/univers` — signature « Tout commence par un lien. »

> Architecture : [`docs/ECOSYSTEME.md`](docs/ECOSYSTEME.md)

## Trois expériences, une seule source de vérité

| Expérience | Espace | Rôle |
| --- | --- | --- |
| **Les mariés** | `/studio` | Créer et organiser : mini-site, invités, RSVP, plan de table, programme, budget, prestataires, Jour J |
| **Les prestataires** | `/pro` — UNION PRO | Préparer et collaborer : missions, agenda, documents, messages, honoraires, portfolio, mini-site professionnel |
| **Les invités** | `/site/:slug` | Découvrir et participer : 12 sections, programme, RSVP sécurisé, livre d’or |

Une seule authentification, un seul moteur, une seule source de données par mariage.
Un utilisateur peut cumuler plusieurs rôles (ex. marié **et** photographe). Le Jour J
est l’espace commun : un conducteur partagé, filtrable par rôle et par métier.

## Fonctionnalités

### Le mini-site public (`/site/:slug`)

12 sections éditables, un compte à rebours en direct, une galerie asymétrique, un programme, des
informations pratiques, une FAQ, une liste de mariage, un livre d'or et un formulaire RSVP complet
(présence, nombre de personnes, repas, allergies, chanson, message).

### Les 14 ateliers de l'espace des mariés (`/studio`)

| Atelier | Rôle |
| --- | --- |
| Tableau de bord | Compte à rebours, taux de RSVP, menus des convives, budget, check-list |
| Éditeur du site | Aperçu en direct desktop/mobile, inspection par section, thèmes, médias |
| Invités & RSVP | Fiches invités, filtres, lien d'invitation personnel, export CSV |
| Plan de table | Glisser-déposer, capacités, convives non placés |
| Programme | Déroulé de la journée, horaire, lieu, catégorie |
| Tâches | Check-list par catégorie, échéances, priorités |
| Prestataires | Équipe du mariage, invitations par lien sécurisé et révocable, états des missions |
| Jour J | Conducteur partagé (moments, missions, lieux, instructions, documents, messages) |
| Budget | Prévu / réel / réglé, progression par catégorie |
| Idées | Moodboard (décoration, menu, photo, voyage) |
| Communication | 6 modèles (save the date, invitation, relance, confirmation, table, remerciements) |
| Messages | Livre d'or et messages RSVP centralisés |
| Réglages | Identité du couple, date, lieu, thème, publication, multi-projets, équipe, export, suppression |

### Les 12 ateliers d'UNION PRO (`/pro`)

Tableau de bord · Agenda · Mariages · Demandes · Missions · Jour J · Documents ·
Budget professionnel · Messages · Portfolio · Mini-site professionnel · Réglages

Catégories de métiers configurables : musicien, DJ, photographe, vidéaste, traiteur,
lieu, wedding planner, fleuriste, décorateur, officiant, transporteur, artisan, autre.

---

## Stack

- **Front** : Vite 7, React 19, TypeScript, Tailwind CSS v4, framer-motion, lucide-react, react-router
- **Back** : API serverless Vercel (`api/*.js`) + Supabase (Postgres, Auth, Storage)
- **Données** : aucune donnée fictive en front — tout passe par les routes API

### Schéma Supabase

| Table | Rôle |
| --- | --- |
| `weddings` | Un mariage (couple, date, lieu, thème, slug public, publication) |
| `sections` | Sections du mini-site (`content` en `jsonb`) |
| `guests` | Invités, réponse RSVP, repas, allergies, table, token d'invitation |
| `guest_tables` | Tables du plan de table (capacité, forme) |
| `schedule_items` | Programme de la journée |
| `tasks` | Check-list (catégorie, échéance, priorité) |
| `budget_items` | Budget (prévu, réel, réglé) |
| `faqs` | Questions fréquentes |
| `inspirations` | Carnet d'idées |
| `messages` | Livre d'or + messages RSVP |
| `media` | Repli de stockage (images téléversées) |

---

## Démarrage local

```bash
npm install
cp .env.example .env   # puis compléter les clés
npm run dev
```

Variables d'environnement (`.env` ou variables de la plateforme) :

| Variable | Usage |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase (serveur + client) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique (auth front, API REST) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service role (API serveur, optionnelle) |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | Identifiants injectés dans le bundle front |
| `VITE_GOOGLE_CLIENT_ID` | Connexion Google (optionnelle) — OAuth natif Supabase, sans proxy externe |

> Sans `SUPABASE_SERVICE_ROLE_KEY`, l'API bascule automatiquement sur la clé publique
> (`api/_supabase.js`) et les images téléversées sont conservées en base puis servies par
> `/api/media?id=…`.

### Compte de démonstration

`demo@example.com` / `password123` — un mariage complet est déjà chargé (24 invités, 6 tables,
programme, budget, check-list, journal d'idées).

### Réinitialiser les sections de démonstration

```bash
npm run seed:sections
npm run seed:universes   # catalogue des univers + espace de démonstration
```

---

## Guides

| Guide | Objet |
| --- | --- |
| [`docs/INSTALLATION.md`](docs/INSTALLATION.md) | Installation locale complète |
| [`docs/SUPABASE.md`](docs/SUPABASE.md) | Configuration Supabase (migrations, RLS, auth, storage, sauvegardes) |
| [`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md) | GitHub, Cloudflare Pages, Vercel, préproduction |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Rapport de sécurité |
| [`docs/RECETTE.md`](docs/RECETTE.md) | Rapport de recette |
| [`docs/GO-NOGO.md`](docs/GO-NOGO.md) | Décision GO / NO GO par environnement |
| [`docs/UNIVERS.md`](docs/UNIVERS.md) | Les douze univers, leur configuration |

## Publication

### Vercel (hébergé)

```bash
npm run build
npx vercel --prod          # variables d'environnement à définir dans le dashboard
```

`vercel.json` contient les variables publiques et la réécriture SPA (`/((?!api/).*)`).

### Cloudflare Pages

Le dossier `functions/api/[route].js` est un adaptateur qui réutilise les handlers Vercel : les
API restent une source unique de vérité.

```bash
npm install -D wrangler
npx wrangler pages project create union-atelier-mariage
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name union-atelier-mariage
npm run build
npx wrangler pages deploy dist --project-name union-atelier-mariage --branch=main
```

`public/_redirects` assure le fallback SPA (`/* /index.html 200`).

### GitHub

```bash
git remote add origin https://github.com/<votre-compte>/union-atelier-mariage.git
git push -u origin main
```

Les workflows fournis :

- `.github/workflows/ci.yml` — build + vérification des routes API
- `.github/workflows/deploy-cloudflare.yml` — publication Cloudflare Pages (secrets
  `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`)
- `.github/workflows/deploy-vercel.yml` — publication Vercel (secrets `VERCEL_TOKEN`,
  `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`)

---

## Structure

```
api/                  Routes serverless Vercel (site, studio, upload, media)
functions/api/        Adaptateur Cloudflare Pages Functions
src/
  components/         UI, layout du studio, moteur du mini-site, éditeur, RSVP
  contexts/           AuthContext (Supabase) + StudioContext (bundle de données)
  lib/                Client API, thèmes, formats, types
  pages/              Landing, connexion, mini-site public, studio/*
public/               Images, favicon, manifest, robots.txt, sitemap.xml
scripts/              Script de seed des sections
```

## AIME ONE — univers « Mariage »

Union est le démonstrateur de l'univers Mariage du moteur universel AIME ONE.
L'intégration est une **extraction de contrats** : aucun second moteur, aucune
réécriture, aucune perte d'atelier.

| Document | Contenu |
| --- | --- |
| [`aime-one/`](aime-one/) | Paquet de contribution : manifeste versionné, schéma, RLS, contrats d'instruments, jetons, traductions |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Noyau générique / règles du domaine / application |
| [`docs/CAUSALITY.md`](docs/CAUSALITY.md) | Relations, représentations autorisées, dérivation |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Constats, corrections, matrice de permissions, résultats de tests |
| [`docs/LICENSES.md`](docs/LICENSES.md) | Licences, polices, images, droits de redistribution |

**15 instruments universels** (rôle générique, sans vocabulaire de mariage) :
`editor`, `mini-site`, `themes`, `collections`, `attendees`, `rsvp`, `seating`,
`schedule`, `budget`, `tasks`, `moodboard`, `communication`, `messages`,
`publication`, `media`.

**Causalité.** Une donnée n’est jamais dupliquée : les représentations autorisées
sont dérivées à la lecture (`deriveSectionContent`). Changer la date du mariage
met à jour la couverture, le pied de page, la section RSVP et les six modèles de
communication — sans synchronisation manuelle.

**Sécurité.** Les brouillons ne sont plus accessibles publiquement, chaque réponse
RSVP ne peut être modifiée que par son jeton d’invitation, les médias de brouillon
sont réservés aux mariés et l’isolation entre mariages est vérifiée côté serveur.

```bash
npm run test:aime-one     # 30 contrôles (sécurité, isolation, causalité, manifeste)
```

### Sauvegarde et restauration

La version stable preceding l’intégration AIME ONE est conservée :

```bash
git tag -l                     # v1.0.0-union
git branch -a                  # backup/pre-aime-one
git checkout backup/pre-aime-one   # restaure la version complète
```

---

## Sécurité, permissions et vie privée

- Registre de membres par mariage (`members`) : rôles, invitations, permissions vérifiés **côté serveur**.
- Les mariés administrent leur mariage ; un prestataire ne voit que ses missions et les informations explicitement partagées.
- Un prestataire ne peut jamais consulter les contrats, factures, tarifs ou données privées d’un autre professionnel.
- Le traiteur reçoit les informations alimentaires strictement nécessaires (repas, allergies, table).
- Brouillons inaccessibles au public ; réponses RSVP modifiables uniquement via le jeton d’invitation ; médias de brouillon réservés aux mariés.
- Export des données personnelles et suppression du compte depuis les réglages.

> Documentation : [`docs/SECURITY.md`](docs/SECURITY.md) · Recette : [`docs/RECETTE.md`](docs/RECETTE.md) · Déploiement : [`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md)

## Tests

```bash
npm run build:clean     # build autonome (aucune variable Supabase/Arena)
npm run test:all        # 30 + 66 + 17 + 27 (automatisés)
npm run verify:security # rapport de sécurité détaillé (26/27 + 1 constat préproduction)
npm run check:release   # 24 contrôles de release (dépôt, build, hébergement, secrets)
npm run archive         # archive ZIP complète, sans secret ni dépendance
```

Le workflow CI compile, vérifie les routes et exécute les tests ; **aucune version
n’est publiée si les tests critiques échouent**.

## Pages légales

`/legal/mentions-legales` · `/legal/confidentialite` · `/legal/conditions`

## Dépôt de référence

- Dépôt privé : `union` (branche `main`)
- Framework : React · TypeScript · Vite
- Compilation : `npm run build` → sortie `dist/`
- Cloudflare Pages : `functions/api/[route].js` (adapter des 9 routes API), `wrangler.toml`
- Préproduction : branche `preprod` → projet Cloudflare Pages distinct, base Supabase distincte

## Licence

MIT — usage libre pour vos mariages.

# Déploiement reproductible — GitHub / Cloudflare / Vercel

Guide pas à pas, de l’installation vierge à la mise en production.

---

## 0. Pré-requis

- Node.js 20+
- Un compte Supabase (projet **production**, distinct du projet de démonstration)
- Un compte GitHub (dépôt **privé**)
- Un compte Cloudflare (ou Vercel) pour l’hébergement

## 1. Base de données de production (indépendante)

1. Créer un projet Supabase dédié (organisation séparée de l’instance de démonstration).
2. Copier `.env.example` vers `.env` et renseigner les valeurs **de production**.
3. Appliquer les migrations SQL :

```bash
# Option A — CLI Supabase (recommandé)
supabase link --project-ref <ref>
supabase db push            # applique supabase/migrations/*.sql

# Option B — SQL direct
psql "$SUPABASE_DB_URL" -f supabase/migrations/0001_init.sql
psql "$SUPABASE_DB_URL" -f supabase/migrations/0002_workspace_rls.sql
psql "$SUPABASE_DB_URL" -f supabase/migrations/0003_universal.sql
psql "$SUPABASE_DB_URL" -f supabase/migrations/0004_space_invitations.sql
psql "$SUPABASE_DB_URL" -f supabase/migrations/0005_identity_email.sql
```

Ordre obligatoire : `0005_identity_email.sql` ajoute la colonne `identities.email`
utilisée par l’API pour rattacher une invitation à un compte authentifié.
Tant qu’elle n’est pas appliquée, l’API s’adapte automatiquement (l’adresse de
référence reste celle du JWT) — mais la base de production doit l’appliquer.

4. Vérifier que les politiques sont bien actives :

```sql
select tablename, policyname, cmd from pg_policies
where schemaname = 'public' order by tablename, policyname;
```

5. Activer l’authentification :
   - **E-mail** : dans *Authentication → Providers → Email*, activer « Confirm email » et
     « Reset password » ; renseigner l’URL de redirection (site de production).
   - **Google** (optionnel) : dans *Authentication → Providers → Google*, activer le
     provider avec l’ID client OAuth de production. Aucune dépendance à un proxy
     externe n’est nécessaire (redirection OAuth native Supabase).
   - **Récupération de compte** : l’URL de redirection de récupération doit pointer
     vers `/connexion`. Un service d’e-mail transactionnel (SMTP) est nécessaire :
     sans lui, la récupération et les confirmations ne sont pas délivrées.

6. Créer le bucket média :

```bash
# Via la CLI ou le tableau de bord : bucket « wedding-media », public
```

## 2. Dépôt GitHub privé

```bash
git init -b main
git remote add origin git@github.com:<org>/union.git
git add -A && git commit -m "UNION — version de production"
git push -u origin main
```

Le dépôt ne contient **aucun secret** : `.env` est ignoré, `.env.example` documente
les variables. Secrets à créer dans *Settings → Secrets and variables → Actions* :

| Secret | Usage |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase de production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service role (**serveur uniquement**) |
| `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` | Publication Cloudflare |
| `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` | Publication Vercel |

## 2 bis. Deux déploiements distincts

| Workflow | Branche | Projet Cloudflare | Base de données | Secrets requis |
| --- | --- | --- | --- | --- |
| `deploy-demo.yml` | `main` | `union-demo` | **aucune** (mode démonstration autonome) | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
| `deploy-preprod.yml` | `preprod` | `union` | Supabase dédiée | + `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY` |

Le workflow de démonstration compile, exécute `check:release` et
`verify:demo-build` (installation propre, build sans une seule variable
Supabase, bundle sans URL Supabase) avant de publier. Le workflow de
préproduction exige en plus `verify:migrations` et `verify:security` : aucune
publication n’a lieu si la sécurité ou les migrations ne sont pas validées.

## 3. Cloudflare Pages

```bash
npm install
npm run build
npx wrangler pages project create union
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name union
npm run deploy:cloudflare
```

`wrangler.toml` déclare `compatibility_flags = ["nodejs_compat"]` (nécessaire pour
`process.env` et `Buffer`) et `pages_build_output_dir = "dist"`.
Le dossier `functions/api/[route].js` expose les routes `/api/*` sur Pages ; les
handlers métier de `api/` restent la source unique de vérité.

**Routes Cloudflare exposées** : `site`, `studio`, `upload`, `media`, `provider`,
`team`, `wedding-space`, `account`, `universe`. Vérifié par :

```bash
npm run test:cloudflare     # 17 contrôles sur l’entrée Pages Functions
```

**Secrets Cloudflare** (variables et secrets sont distincts) :

```bash
# variables publiques — déjà dans wrangler.toml ([vars])
# secrets — jamais dans le dépôt
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name union
```

| Secret | Rôle |
| --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | lectures/écritures privilégiées (API) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet (variable publique) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clé publishable (variable publique) |

Sans `SUPABASE_SERVICE_ROLE_KEY`, l’API bascule sur la clé publique **confinée par
la RLS** (mode dégradé signalé dans les logs) : le service de production doit
toujours définir le secret.

## 4. Vercel

```bash
npm run build
npx vercel --prod
```

Variables à définir dans le tableau de bord Vercel (mêmes noms que ci-dessus).

## 5. CI — aucune publication si les tests échouent

`.github/workflows/ci.yml` compile, vérifie la syntaxe des routes et lance
`npm run test:all` (sécurité, isolation, causalité, recette).
Les workflows `deploy-cloudflare.yml` et `deploy-vercel.yml` ont une étape
`verify` dont dépend le déploiement : **une version dont les tests critiques
échouent n’est jamais publiée**.

## 6. Préproduction / production

- Un projet Supabase par environnement (jamais le même) ; les secrets sont
  définis par environnement dans GitHub (Environment « staging » / « production »).
- Un projet Cloudflare Pages par branche : `main` → production, `preprod` → préproduction.
- Le fichier `vercel.json` ne contient que des variables publiques : les secrets
  restent dans l’interface des plateformes.

```bash
# Préproduction
git checkout -b preprod
git push origin preprod
# → Cloudflare Pages : branche « preprod » ; Vercel : preview
```

## 7. Sauvegardes & restauration

```bash
export UNION_BACKUP_KEY="…une passphrase…"
npm run backup                              # → backups/union-<date>.enc.json
npm run restore -- backups/union-….enc.json      # simulation (vérification)
npm run restore -- backups/union-….enc.json --apply  # écriture réelle
```

- **Chiffrement réel** : AES-256-GCM, clé dérivée par scrypt à partir de
  `UNION_BACKUP_KEY` (ou `BACKUP_PASSPHRASE`).
- **Pagination** : lecture par blocs de 500 lignes.
- **Toutes les tables** : mariage **et** univers (identités, organisations,
  activités, espaces, configurations d’univers, projets, relations, permissions,
  invitations, publications, agenda, médias).
- **Restauration vérifiée** : déchiffrement, contrôle de la présence de chaque
  table et du nombre de lignes ; l’écriture suit l’ordre des clés étrangères.
- Les fichiers contiennent des données personnelles : `backups/` est ignoré par
  git et par `.vercelignore`.

Sauvegarde automatique recommandée (cron quotidien) :

```bash
0 3 * * * cd /srv/union && npm run backup >> /var/log/union-backup.log 2>&1
```

## 7 bis. Déploiement Cloudflare Pages indépendant

UNION est conçu pour un hébergement indépendant : aucune ressource du
déploiement ne dépend d’un service de démonstration.

```bash
# 1. projet Cloudflare
npx wrangler pages project create union

# 2. variables publiques (dashboard Cloudflare → Settings → Environment variables)
#    NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
#    VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_GOOGLE_CLIENT_ID

# 3. secret serveur (jamais dans le dépôt)
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name union

# 4. build & publication
npm run build
npx wrangler pages deploy dist --project-name union --branch=main
```

Vérifications préalables :

```bash
npm run check:release   # 24 contrôles (dont la couverture des 9 routes API)
npm run test:cloudflare # 17 contrôles sur l’entrée Pages Functions
```

Les Pages Functions (`functions/api/[route].js`) réutilisent les handlers
`api/*.js` : un seul moteur, deux déploiements.

## 7 bis. Build autonome

Le site peut être compilé **sans aucune variable d’environnement** : le bundle
ne contient alors ni URL de base de données, ni appel externe (les polices sont
auto-hébergées dans `public/fonts/`).

```bash
npm run build:clean     # compile avec un dossier d’environnement vide
```

Vérification : `npm run verify:demo-build` (installation vierge, build, absence
d’URL Supabase dans le bundle, présence du mode démonstration).

## 8. Archive source

```bash
npm run archive     # archives/union-v<version>-source-<date>.tar.gz
```

L’archive contient la source complète (application, API, migrations, docs,
workflows) **sans** `node_modules`, `dist`, `.env`, `.git` ni fichiers de travail.

## 9. Rotation et nettoyage

- Purge des comptes de test :
  `supabase auth` → ou un script admin listant les e-mails `@exemple.fr`.
- Le compte de démonstration (`demo@example.com`) **n’existe pas** en production :
  le seed est manuel (`npm run seed:sections`) et n’est jamais exécuté au
  démarrage du site.

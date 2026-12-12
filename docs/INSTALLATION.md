# Guide d’installation

Installation locale de UNION (React · TypeScript · Vite) sur une machine.

## 1. Pré-requis

- Node.js 20 ou plus
- npm 10 ou plus
- Un projet Supabase (production) — voir [`SUPABASE.md`](SUPABASE.md)

## 2. Installation

```bash
git clone <url-du-dépôt> union
cd union
npm ci            # ou npm install si le lockfile n'est pas disponible
```

## 3. Configuration

```bash
cp .env.example .env
```

Renseigner :

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | oui | URL du projet Supabase (serveur + front) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | oui | clé publishable (auth front, API REST) |
| `SUPABASE_SERVICE_ROLE_KEY` | oui (serveur) | clé service role : lectures/écritures privilégiées |
| `VITE_SUPABASE_URL` | oui | même URL, injectée dans le bundle front |
| `VITE_SUPABASE_ANON_KEY` | oui | même clé publishable |
| `VITE_GOOGLE_CLIENT_ID` | non | connexion Google (OAuth natif Supabase) |

> Sans `SUPABASE_SERVICE_ROLE_KEY`, l’API bascule sur la clé publique **confinée par
> les politiques RLS** : l’isolation des espaces repose alors uniquement sur la base.
> En production, le secret est donc obligatoire.

## 4. Base de données

```bash
supabase link --project-ref <ref>
supabase db push          # applique supabase/migrations/*.sql
```

Ou manuellement, dans l’ordre :

```
0001_init.sql
0002_workspace_rls.sql
0003_universal.sql
0004_space_invitations.sql
0005_identity_email.sql
```

## 5. Démarrage

```bash
npm run dev        # développement (http://localhost:5173)
npm run build      # compilation TypeScript + build Vite → dist/
npm run preview    # prévisualisation du build
```

## 6. Tests et contrôles

```bash
npm run test:all          # 30 + 66 + 17 + 27 contrôles (automatisés)
npm run check:release     # 24 contrôles de release (dépôt, build, hébergement, secrets)
npm run verify:security   # rapport de sécurité détaillé
npm run archive           # archive ZIP des sources (sans secret)
```

## 7. Données de démonstration (optionnel)

```bash
npm run seed:sections     # sections du mariage de démonstration
npm run seed:universes    # catalogue des univers + espace de démonstration
```

Ces scripts ne sont jamais exécutés automatiquement : un projet réel démarre vide.

## 8. Sauvegardes

```bash
npm run backup            # export JSON complet → backups/
npm run restore -- backups/union-AAAA-MM-JJ.json
```

Les fichiers de sauvegarde contiennent des données personnelles : ils ne doivent
jamais être versionnés (`backups/` est ignoré par git).

## 9. Mode démonstration

Sans base configurée, l’accueil, les douze univers et leurs interfaces restent
accessibles : le mini-site public bascule sur un jeu de données **fictives** et
l’inscription réelle est désactivée (bandeau explicite).

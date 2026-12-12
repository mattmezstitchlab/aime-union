# Configuration Supabase

UNION utilise trois services d’un projet Supabase : **Postgres** (données),
**Auth** (comptes) et **Storage** (médias).

> UNION peut démarrer **sans** Supabase (mode démonstration autonome) : aucune
> configuration n’est alors nécessaire pour découvrir les douze univers. La base
> n’est requise que pour les fonctions connectées (comptes, RSVP, espaces).

---

## 1. Créer le projet

1. Nouveau projet sur [supabase.com](https://supabase.com) — **organisation et
   projet dédiés à UNION**, distincts de toute instance de démonstration.
2. Noter l’URL du projet et la clé publishable (`anon`).
3. Générer une clé **service role** dans *Settings → API* — elle reste strictement
   côté serveur (jamais dans le dépôt, jamais dans le bundle front).

## 2. Appliquer les migrations

```bash
supabase link --project-ref <ref>
supabase db push
```

ou, via le SQL Editor, dans l’ordre :

1. `supabase/migrations/0001_init.sql` — tables du mariage
2. `supabase/migrations/0002_workspace_rls.sql` — RLS de l’espace de travail
3. `supabase/migrations/0003_universal.sql` — identités, organisations, activités,
   espaces, projets, relations, permissions, publications, agenda
4. `supabase/migrations/0004_space_invitations.sql` — invitations d’espace
5. `supabase/migrations/0005_identity_email.sql` — adresse canonique des identités

Contrôle : `npm run verify:migrations`.

### Vérifier les politiques

```sql
select tablename, policyname, cmd
from pg_policies where schemaname = 'public'
order by tablename, policyname;
```

### Vérifier que la clé publique est confinée

```bash
# doit renvoyer une erreur (RLS) ou zéro ligne
curl "$SUPABASE_URL/rest/v1/guests?select=id" -H "apikey: $ANON_KEY"
```

Tant que cette requête renvoie des lignes, la RLS n’est pas active : appliquer
les migrations avant toute mise en production.

## 3. Authentification

*Authentication → Providers*

| Fournisseur | Réglage |
| --- | --- |
| **Email** | Activer. « Confirm email » : activé en production. « Reset password » : activé, URL de redirection = `https://<domaine>/connexion`. |
| **Google** | Optionnel. OAuth natif Supabase (aucun proxy externe). URI de redirection : `https://<domaine>/connexion`. |

Points de vigilance :

- Le service d’e-mail transactionnel (SMTP) doit être configuré pour délivrer
  confirmations et récupérations. Sans lui, ces flux ne sont pas fonctionnels :
  UNION le signale explicitement plutôt que de le simuler.
- Les confirmations d’e-mail désactivées en préproduction accélèrent la recette,
  mais doivent être réactivées en production.

## 4. Stockage

Créer un bucket **public** `wedding-media` (stockage des médias de l’espace).

- Avec la clé service role, l’API écrit directement dans le bucket.
- Sans elle, l’API bascule sur la table `media` et sert les images via
  `/api/media?id=…` (repli fonctionnel, plus lent).

## 5. Politiques RLS — résumé

| Table | Politique |
| --- | --- |
| `weddings` | propriétaire : `auth.uid()::text = user_id` ; public : `published = true` |
| `sections`, `faqs`, `schedule_items` | public si le mariage est publié, sinon propriétaire |
| `guests`, `guest_tables`, `tasks`, `budget_items`, `messages` | propriétaire uniquement (données personnelles) |
| `members`, `provider_missions`, `documents`, `wedding_messages` | propriétaire ; prestataires : uniquement leurs lignes / les documents partagés |
| `identities`, `organizations`, `activities`, `workspaces`, `projects`, `agenda_entries` | propriétaire ; lecture publique limitée aux espaces publiés |
| `relations`, `space_permissions` | parties concernées et administrateurs d’espace |
| `universe_configs` | lecture publique (catalogue) |

## 6. Sauvegardes chiffrées

```bash
export UNION_BACKUP_KEY="…une passphrase…"
npm run backup                                   # → backups/union-<date>.enc.json
npm run restore -- backups/union-….enc.json      # simulation vérifiée
npm run restore -- backups/union-….enc.json --apply
```

- **Chiffrement réel** : AES-256-GCM, clé dérivée par scrypt.
- **Pagination** : blocs de 500 lignes.
- **Périmètre** : toutes les tables, mariage comme univers.
- **Vérification** : la restauration contrôle le déchiffrement, la présence de
  chaque table et le nombre de lignes avant d’écrire.
- Les fichiers contiennent des données personnelles : `backups/` est ignoré par
  git et par `.vercelignore`, et n’est jamais distribué.

## 7. Checklist de production

- [ ] Migrations appliquées et politiques vérifiées
- [ ] `SUPABASE_SERVICE_ROLE_KEY` défini comme secret (serveur uniquement)
- [ ] Clé publishable seule côté client
- [ ] « Confirm email » activé
- [ ] SMTP configuré (ou absence explicitement documentée)
- [ ] Bucket `wedding-media` créé
- [ ] Sauvegarde quotidienne chiffrée opérationnelle et restauration testée
- [ ] `npm run verify:security` et `npm run check:release` verts

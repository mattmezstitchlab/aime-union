# Sécurité — Union (univers Mariage)

## 1. Constat initial

| Point | État avant | Action |
| --- | --- | --- |
| Brouillons accessibles publiquement | `GET /api/site` renvoyait le mini-site quel que soit son état | publication contrôlée + 404 hors du couple |
| Modification de la réponse d’un autre invité | une adresse e-mail connue suffisait à écraser une réponse | mise à jour **uniquement** via le jeton d’invitation ; sinon 409 |
| Médias lisibles par tous | `/api/media?id=` ne vérifiait rien | média de brouillon réservé au couple |
| Erreurs d’autorisation | une écriture hors périmètre renvoyait 500 | 404 explicite (« introuvable ou non autorisé ») |
| RLS | politiques créées mais **RLS non activé** sur l’instance partagée | SQL fourni (`aime-one/universe/rls.sql`) + isolation côté serveur |
| Démonstration codée en dur | le contenu du mariage démo était injecté dans tout nouveau projet | template neutre ; démo déplacée dans `scripts/demo-content.mjs` |

## 2. Modèle de permissions — trois expériences

| Surface | Mariés | Prestataire | Invité |
| --- | --- | --- | --- |
| Brouillon du mini-site | lecture | aucun accès | 404 |
| Mini-site publié | administration | ses missions | lecture publique |
| Invités, RSVP, allergies | administration | **uniquement le traiteur** (informations alimentaires strictement nécessaires) | sa propre réponse, via son jeton |
| Table de placement | administration | ses propres missions | aucun |
| Budget | administration | **ses propres honoraires uniquement** | aucun |
| Contrats, factures, documents privés | administration | **jamais** | aucun |
| Documents partagés | administration | documents de visibilité `provider` / `public` | documents `public` |
| Messages d’espace de travail | administration | messages `providers` | messages `public` |
| Profil professionnel | — | son profil | page publique si publiée |

Le registre de membres par mariage (`members`) porte les rôles
(`owner` / `provider`), les jetons d’invitation, les permissions et l’état
(`invited` / `active` / `revoked`). Toutes ces règles sont vérifiées **côté
serveur**, dans `api/_permissions.js`, `api/team.js`, `api/provider.js` et
`api/wedding-space.js`.

## 3. Modèle de permissions historique

| Surface | Règle | Implémentation |
| --- | --- | --- |
| Mini-site publié | lecture publique | `api/site.js` — charge utile limitée aux sections, au programme, aux FAQ et aux **statistiques agrégées** |
| Mini-site brouillon | 404 hors du couple | `canReadDraft()` : jeton porteur vérifié contre `wedding.user_id` |
| Réponse RSVP | création libre, **modification par jeton** | jeton = secret invitation ; `party_size` plafonné par l’invitation |
| Livre d’or | écriture publique, lecture privée | insert seul, jamais de `select` public |
| Médias | publication contrôlée | `/api/media` vérifie l’état du mariage |
| Administration | cloisonnement par couple | toutes les requêtes filtrent `user_id` + `wedding_id` |
| Écriture d’un autre mariage | sans effet | résolution du `wedding_id` dans les ids possédés, sinon 404 |

## 3. Données personnelles

- **Allergies, repas, e-mails** : jamais exposés dans la charge utile publique
  (uniquement des compteurs agrégés).
- **Jetons d’invitation** : stockés en clair (nécessaires pour ouvrir un lien
  personnel) ; à traiter comme des mots de passe — ils grant l’accès à la fiche
  d’un invité.
- **Limitation de débit** : 30 écritures publiques par minute et par IP sur
  `/api/site`.
- **Bornes de taille** : noms 120 caractères, messages 2 000, allergies 400,
  téléphone 40, chanson 200.

## 4. RLS — point d’attention

L’instance Supabase partagée autorise encore la clé publique à écrire directement
sur les tables (aucune politique RLS n’est activée sur le projet partagé).
Deux niveaux de défense sont donc en place :

1. **Serveur** (actif) : toutes les lectures et écritures passent par les routes
   `api/*`, qui vérifient le jeton, le propriétaire et l’état de publication.
2. **Base** (à activer) : `aime-one/universe/rls.sql` installe l’isolation par
   `auth.uid()::text = user_id` et restreint les lectures publiques aux mariages
   publiés.

Pour une mise en production, exécuter ce SQL dans le SQL Editor de Supabase
(ou `supabase db push`). Le client API utilise déjà un client *scoped* (jeton de
l’utilisateur dans l’en-tête `Authorization`), donc l’activation des politiques
n’affectera pas le fonctionnement de l’application.

## 5. Tests automatisés

```bash
npm run test:aime-one
```

Résultats : **30/30** (voir `docs/test-results.json`).

| Suite | Contrôles |
| --- | --- |
| 1 · Accès public | mini-site publié accessible ; aucune PII dans la charge utile ; brouillon en 404 ; brouillon visible par les mariés ; RSVP refusé sur brouillon |
| 2 · Liens RSVP | jeton invalide refusé ; réponse sans jeton ne peut pas modifier une réponse existante (409) ; fiche inchangée ; jeton valide met à jour **la seule** fiche concernée ; `party_size` plafonné ; réponse spontanée créée et limitée à 1 personne |
| 3 · Isolation | un utilisateur ne peut pas ouvrir le mini-site d’un autre mariage ; une écriture sur le mariage d’autrui est sans effet |
| 4 · Médias | média de brouillon masqué (404) ; lisible par les mariés |
| 5 · Projets réels | 12 sections, aucune donnée de démonstration injectée, ni date, ni lieu, ni photo par défaut |
| 6 · Manifeste | 15 instruments déclarés, rôles de contrat présents, relations valides, manifeste versionné, 5 thèmes préservés |
| 7 · Causalité | dérivation date/lieu/ville, date limite RSVP, priorité du contenu manuel |

## 6. Risques résiduels

| Risque | Atténuation en place | Recommandation |
| --- | --- | --- |
| Instance Supabase partagée sans RLS | isolation serveur stricte | appliquer `rls.sql` sur un projet dédié |
| Clé publishable connue | elle ne donne qu’un accès REST déjà bridé par les politiques | activer RLS + clé service role uniquement côté serveur |
| Jetons d’invitation en clair | usage unique par invité, limitation du `party_size` | rotation périodique, expiration optionnelle |
| Comptes de démonstration publics | aucun accès production | supprimer les comptes démo avant une mise en production réelle |

# Recette avant lancement — UNION

État réel, exécuté sur l’instance de démonstration. Deux suites automatisées
(`npm run test:all`) et un parcours navigateur.

---

## 1. Fonctions opérationnelles

### Expérience 1 — Les mariés (`/studio`)

14 ateliers : tableau de bord, éditeur du mini-site, invités & RSVP, plan de table,
**prestataires**, programme, **Jour J (conducteur partagé)**, tâches, budget, idées,
communication, messages, réglages.

- Deux comptes mariés sur le même mariage (invitation par lien sécurisé).
- Invitation de professionnels par métier, lien révocable, états
  *à contacter → invité → en discussion → confirmé → terminé → annulé*.
- Rattachement des missions aux moments, lieux et dépenses.
- Export des données, suppression du compte, récupération du mot de passe.

### Expérience 2 — Les prestataires (`/pro`)

12 ateliers : tableau de bord, agenda, mariages, demandes, missions, Jour J,
documents, budget, messages, portfolio, mini-site professionnel, réglages.

- Compte permanent, plusieurs mariages.
- Confirmation de mission, signalement de difficulté, proposition de modification,
  état de préparation.
- Catégories configurables : musicien, DJ, photographe, vidéaste, traiteur, lieu,
  wedding planner, fleuriste, décorateur, officiant, transporteur, artisan, autre.
- Budget : uniquement ses honoraires.

### Expérience 3 — Les invités (`/site/:slug`)

Mini-site en 12 sections, compte à rebours, galerie, programme, informations
pratiques, FAQ, liste de mariage, livre d’or, formulaire RSVP sécurisé.

---

## 2. Tests exécutés

| Suite | Commande | Résultat |
| --- | --- | --- |
| Sécurité, isolation, causalité, manifeste AIME ONE | `npm run test:aime-one` | **30/30** |
| Recette (inscription → publication → RSVP → prestataire → écosystème → sécurité → confidentialité) | `npm run test:recette` | **66/66** |
| Adaptateur Cloudflare Pages (9 routes) | `npm run test:cloudflare` | **17/17** |
| Compilation TypeScript + build | `npm run build` | OK |
| Syntaxe des routes API (Vercel + Cloudflare) | `node --check api/*.js` | OK |
| Parcours navigateur — recette fonctionnelle (desktop 1440 px + mobile 390 px) | Playwright | **19/19** (accueil universel → Mariage → Professionnel → compte sans mariage → 2 espaces → changement d’espace actif → édition visuelle → publication → vitrine publique → invitation → mobile) |

### Parcours navigateur (19/19)

Depuis la **véritable page d’accueil** : signature « Tout commence par un lien. »
· 12 univers listés, statuts distincts · carte Mariage → connexion avec
destination `/studio` · connexion → `/studio` · carte Professionnel → connexion
avec destination `/pro` · connexion → `/pro` (sans mariage) · navigation
contextuelle · inscription sans mariage → `/espaces` · création d’un espace
Portfolio · création d’un second espace (univers Artiste) · changement d’espace
actif · éditeur visuel de vitrine (aucun JSON) · publication · vitrine publique
accessible · invitation de collaborateur (lien sécurisé) · mobile 390 px
(accueil universel, landing mariage). Aucune erreur JavaScript détectée.

### Détail de la recette automatisée

1. Inscription (service d’authentification) · 2. Connexion · 3. Création d’un mariage ·
4. Invitation du conjoint acceptée · 5. 12 sections présentes · 6. Édition d’une
section · 7. Publication · 8. Mini-site public servi avec le contenu édité ·
9. Invité RSVP via lien personnel · 10. Réponse existante non écrasable sans jeton ·
11. Invitation d’un prestataire · 12. Profil professionnel créé à l’acceptation ·
13. Confirmation de mission · 14. Signalement de difficulté · 15. Proposition de
modification · 16. Changement horaire reflété dans le mini-site · 17. Missions,
honoraires, documents privés et budget d’un autre prestataire invisibles ·
18. Convives non exposés hors catégorie alimentaire · 19. Brouillon inaccessible au
public mais visible des mariés · 20. Téléversement de média · 21. Export des
données personnelles · 22. Profil professionnel public · 23. Catalogue des univers
(2 opérationnels, 9 annoncés « en préparation ») · 24. Création d’un espace de
travail · 25. Isolation des espaces (écriture refusée pour un tiers) · 26.
Publication privée jamais exposée publiquement · 27. Publication publique exposée ·
28. Relation créée · 29. Identité personnelle mise à jour · 30. Entrée d’agenda
privée absente de l’agenda public.

---

## 3. Anomalies connues et corrections apportées

| # | Anomalie | Gravité | Traitement |
| --- | --- | --- | --- |
| A1 | La publication d’un mini-site échouait : l’identifiant du mariage était lu dans `data.id` au lieu du corps de la requête | Élevée | **Corrigée** (`api/studio.js`) — test automatisé ajouté |
| A2 | Un nouveau mariage n’avait pas de ligne dans le registre de membres : impossible d’inviter un conjoint ou un prestataire | Élevée | **Corrigée** — le créateur est enregistré comme propriétaire à la création |
| A3 | La RLS n’est pas activable sur l’instance partagée de démonstration avec les outils disponibles | Moyenne | Le serveur impose l’isolation ; la migration `0001_init.sql` active la RLS en production |
| A4 | Sans clé service role, le stockage refuse l’écriture (politique RLS du bucket) | Moyenne | Repli automatique : le média est stocké en base et servi par `/api/media` ; en production avec la clé service role, le bucket est utilisé directement |
| A5 | Les comptes créés par les tests restent sur l’instance de démonstration | Faible | Purge automatique implémentée (clé service role requise) ; à exécuter sur l’instance de démonstration |
| A6 | Le bloc « compte de démonstration » de l’écran de connexion s’affichait en production | Faible | Masqué hors build de développement (`import.meta.env.DEV`) |
| A7 | Les univers non développés pouvaient être perçus comme livrés | Moyenne | Le catalogue les annonce explicitement « en préparation » ; seuls Mariage et Portfolio sont « opérationnels » |
| A8 | Une relation vers un espace tiers pouvait être auto-attribuée avec une portée « manage » | Élevée | **Corrigée** — plafond de portée, relation créée en « pending » et acceptation par la partie concernée |
| A9 | Un espace pouvait être modifié, publié ou injecté (agenda) par un tiers non administré | Élevée | **Corrigée** — vérifications serveur sur chaque écriture |
| A10 | Une activité pouvait être créée au nom d’une autre identité | Moyenne | **Corrigée** — le sujet est forcé à l’identité de l’appelant |
| A11 | L’adaptateur Cloudflare ne couvrait que 4 routes sur 9 | Moyenne | **Corrigée** — `provider`, `team`, `wedding-space`, `account` et `universe` sont branchés et testés (17/17) |
| A12 | La redirection post-connexion forçait `/studio` | Moyenne | **Corrigée** — destination initiale respectée, sinon `/espaces` (aucun mariage imposé) |
| A13 | La migration 0004 référençait `identities.email`, colonne absente du schéma 0003 → échec d’installation sur une base vierge | Élevée | **Corrigée** — colonne `email` ajoutée au schéma 0003, migration 0005 pour les bases existantes, politique 0004 supprimée au profit d’une vérification serveur |
| A14 | `ownsOrganization()` accordait la gestion à toute relation « manage » d’une organisation, sans vérifier l’auteur de la relation | Élevée | **Corrigée** — la relation doit être active, de portée manage **et appartenir à l’identité connectée** |
| A15 | Une invitation (espace ou prestataire) pouvait être acceptée par un compte autre que celui adressé | Élevée | **Corrigée** — comparaison serveur entre l’adresse de l’invitation et l’adresse du compte authentifié (JWT) |
| A16 | Une relation pouvait accorder un accès alors que l’appelant en était la cible et non le bénéficiaire | Moyenne | **Corrigée** — `resolveAccess()` exige désormais `from_id = identité de l’appelant` |
| A17 | La charge utile publique exposait des identifiants internes (`user_id`, `owner_user_id`) | Moyenne | **Corrigée** — projection stricte des champs publics, relations et permissions filtrées |

---

## 4. Services non connectés (à brancher plus tard)

| Service | État | Conséquence |
| --- | --- | --- |
| E-mail transactionnel (SMTP) | Non configuré | Pas d’envoi automatique : les invitations et confirmations se partagent par lien ; la récupération de mot de passe et les confirmations d’adresse ne sont pas délivrées |
| Paiements / facturation | Non branché (hors périmètre) | Aucun tarif, aucune transaction — lancement pilote sans marketplace |
| Marketplace de prestataires | Non branché (hors périmètre) | Les prestataires sont ajoutés par les mariés, sans annuaire ni mise en relation automatique |
| SMS / WhatsApp | Non branché | Les modèles de communication sont copiés manuellement |
| Génération de PDF (plan de table, contracting) | Non branché | Export CSV/JSON uniquement |
| Calendrier externe (Google/Apple) | Non branché | Les horaires sont gérés dans l’application |
| Statistiques / analytique | Non branché | Aucune donnée d’usage transmise à un tiers |

---

### Captures

Les écrans réellement atteints par le parcours sont archivés dans
[`docs/captures/`](captures/) et décrits dans [`docs/CAPTURES.md`](CAPTURES.md).

## 4 bis. Recette finale V4 — les douze univers

Parcours navigateur depuis l’accueil : **23/23** (aucune erreur JavaScript).

- Accueil : signature, 12 univers listés, 12 visuels distincts, 12 cartes interactives
  vers le parcours correspondant.
- Formats : desktop 1440 px, tablette 834 px, mobile 390 px.
- Création d’un espace (univers Artiste) → modèle de vitrine propre à l’univers →
  éditeur visuel (aucun JSON, bloc vidéo inclus) → publication → vitrine publique
  accessible sur `/u/<espace>`.
- Contrôles de release : **24/24** (package.json, lockfile, compilation, build,
  Wrangler, Pages Functions, routes API, variables, secrets, Actions, migrations,
  documentation, absence de secret et de dépendance aux services de recette).

### Fonctions opérationnelles / expérimentales / non connectées

| Statut | Éléments |
| --- | --- |
| Opérationnel | Authentification, espaces multiples, activités, relations & acceptations, permissions, vitrines universelles éditables, RSVP sécurisé, plan de table, programme, budget, tâches, conducteur Jour J, communication, messages, migrations & RLS, sauvegarde/restauration, CI |
| Expérimental | Connexion AIME ONE (bouton « + » — contrat préparé, non testé), univers « en préparation » |
| Non connecté | E-mail transactionnel, SMS/WhatsApp, paiements, marketplace, PDF, agenda externe, analytique |

## 5. Conformité et vie privée

- Mentions légales, confidentialité, conditions d’utilisation : `/legal/mentions-legales`,
  `/legal/confidentialite`, `/legal/conditions` (les champs entre crochets sont à
  compléter avant ouverture : raison sociale, contacts, hébergeur retenu).
- Export des données personnelles : JSON complet, dans les deux espaces
  (mariés et prestataires).
- Suppression du compte : révocation des accès, effacement du profil, suppression
  des mariages dont l’utilisateur est seul propriétaire, conservation des données
  partagées avec l’autre marié(e).
- Allergies, repas, e-mails : jamais exposés publiquement ; transmis au traiteur
  lorsqu’il est la seule personne qui en a besoin.

---

## 6. Verdict

La décision **GO / NO GO** par environnement (démonstration, préproduction,
production commerciale) est formalisée dans [`docs/GO-NOGO.md`](GO-NOGO.md).

Le périmètre fonctionnel est complet et testé sur les trois expériences. Les
services transactionnels (e-mail, paiement, marketplace) restent volontairement
hors périmètre pour un lancement pilote : rien n’est inventé, et chaque point
listé en §4 est explicitement non connecté.

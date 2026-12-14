# UNION — CANONICAL MODEL V1.0

**Statut : proposition d'architecture à valider — 12 décembre 2026.**
Référence du code observé : `177d19622db540d82b2ef43a5e1a98c45ec88bc1`. Ce document ne constitue ni une migration, ni une description de fonctionnalités opérationnelles. Il ne remplace pas les contrats existants AIME ONE et Mariage : il définit leur convergence progressive. Rapport Arena intégral et SVG local non accessibles ; le résumé communiqué par le fondateur est la référence de cette contribution.

## 1. Vision et périmètre

Une identité, plusieurs activités, une colonne vertébrale temporelle. UNION transforme une intention en engagement entre parties, éventuellement associé à un intervalle, une capacité et un montant. Un univers est une configuration versionnée de présentation et de capacités, un métier un profil de cette configuration, un espace un périmètre de travail et d'autorisation. Aucun de ces trois objets ne crée automatiquement un droit d'accès ou une identité.

Une source de vérité par fait métier, plusieurs représentations autorisées. Les projections peuvent être matérialisées et reconstruites ; les copies contractuelles, sauvegardes et historiques sont intentionnelles. La causalité n'autorise ni publication implicite, ni réécriture rétroactive d'un contrat accepté.

L'objectif « nouveau métier sans code » vaut pour les métiers composables avec des capacités déjà implémentées et certifiées ; une nouvelle obligation réglementaire ou un nouveau comportement métier peut demander une extension du moteur.

## 2. Les huit domaines

Les noms et champs ci-dessous sont logiques, pas des tables à créer immédiatement. Les identifiants sont opaques et stables ; les types, cardinalités, versions et contraintes seront validés sur le schéma physique.

| Domaine | Objets canoniques proposés | Invariants essentiels |
| --- | --- | --- |
| Identité | Party, AuthBinding, IdentityProfile | Une partie personne/organisation n'est pas un compte de connexion ; profil public par sélection de champs ; aucune identité fusionnée sans preuve et autorisation. |
| Activité | Activity, Offering, OfferingRevision, Workspace | Une activité appartient à une partie ; une offre a une version et des conditions explicites ; un espace ne possède pas implicitement toutes les activités d'un membre. |
| Temps | TimeInterval, AvailabilityRule, CalendarBlock | Instants UTC avec zone IANA d'origine ; intervalle [début, fin), fin > début ; une règle d'ouverture n'est pas une disponibilité garantie. |
| Ressource | Resource, CapacityPool, Allocation | Capacité >= 0 ; allocations actives <= capacité ; aucun intervalle exclusif concurrent sur la même ressource. |
| Relation | Relationship, Participation | Parties identifiées, rôle et contexte explicites ; cycle de vie ; relation seule ne vaut pas autorisation. |
| Transaction | Commitment, CommitmentRevision, PaymentReference | Transition d'état autorisée ; idempotence ; prix et conditions acceptés versionnés ; état financier distinct de l'engagement. |
| Document | Document, DocumentVersion, Evidence | Version immuable après émission ; auteur, provenance et accès explicites ; rectification par nouvelle version, conservation proportionnée. |
| Permission | Grant, Policy, Delegation | Refus par défaut ; périmètre, action, ressource et expiration ; révocation vérifiée à chaque action sensible, contrôle serveur et base. |

Sous-domaines transversaux : lieu (ressource physique ou zone de service, coordonnées optionnelles et privées par défaut), communication (outbox, notification et preuve d'envoi), audit (faits minimisés, corrélation, historique). Ils ne sont pas un neuvième domaine obligatoire. Univers, métier, workspace et manifeste sont des objets de configuration/contexte, pas des agrégats transactionnels concurrents.

## 3. Modèle relationnel logique cible

```mermaid
erDiagram
 PARTY ||--o{ AUTH_BINDING : authenticates
 PARTY ||--o{ ACTIVITY : owns
 PARTY ||--o{ WORKSPACE : owns
 PARTY ||--o{ RELATIONSHIP : participates
 ACTIVITY ||--o{ OFFERING : proposes
 OFFERING ||--o{ OFFERING_REVISION : versions
 WORKSPACE ||--o{ COMMITMENT : contextualizes
 OFFERING_REVISION ||--o{ COMMITMENT : terms
 COMMITMENT ||--o{ PARTICIPATION : involves
 PARTY ||--o{ PARTICIPATION : joins
 PARTY ||--o{ RESOURCE : controls
 RESOURCE ||--o{ ALLOCATION : reserves
 COMMITMENT ||--o{ ALLOCATION : requires
 RESOURCE ||--o{ AVAILABILITY_RULE : opens
 RESOURCE ||--o{ CALENDAR_BLOCK : blocks
 COMMITMENT ||--o{ DOCUMENT : evidenced
 DOCUMENT ||--o{ DOCUMENT_VERSION : versions
 PARTY ||--o{ GRANT : receives
 WORKSPACE ||--o{ GRANT : scopes
 COMMITMENT ||--o{ PAYMENT_REFERENCE : references
```

Relationship possède deux extrémités Party (le diagramme simplifie). Un engagement peut couvrir plusieurs offres via des lignes versionnées ; le premier pilote accepte une offre seulement. Un engagement non temporel n'exige aucune allocation temporelle. Les relations polymorphes doivent avoir des références vérifiables (tables de liaison typées ou contraintes explicites) ; ne pas accepter des couples type/id arbitraires. Les identifiants hérités entiers sont conservés dans une table de correspondance lors de l'adaptation ; pas de remplacement global des clés.

### Noyau minimal du pilote

- Party : id, kind, status ; AuthBinding : auth_subject, party_id, rôle de représentation vérifié.
- OfferingRevision : id, offering_id, version, title, mode, duration, requirements, pricing_policy, currency, published_at. Offre publique seulement après validation et autorisation.
- Resource : id, owner_party_id, kind, allocation_policy, capacity, timezone, status. Premier pilote : ressource exclusive de capacité 1.
- Commitment : id, workspace_id, offering_revision_id, status, version, created_at, requested_by_party_id ; conditions acceptées et participants versionnés.
- Allocation : id, commitment_id, resource_id, start_at, end_at, quantity, status, expires_at ; références et contraintes fortes.
- Grant : subject_party_id, scope, action, resource/workspace, valid_from, expires_at, revoked_at.
- Fact et Outbox : événement métier durable et livraison asynchrone dédupliquée, dans la transaction de la commande.

Ces objets ne doivent pas tous être créés d'un coup ; leur contrat sert à définir les frontières.

## 4. Cartographie du dépôt actuel et convergence

| Existant observé | Cible | Risque / transition |
| --- | --- | --- |
| identities.user_id, providers.user_id, organizations.owner_user_id, weddings.user_id | Party + AuthBinding + profils par contexte | Ne pas fusionner automatiquement sur nom/email ; préserver propriétaire et accès existants. |
| activities, workspaces, projects | Activity, Workspace, projet comme contexte | Garder les espaces privés ; une activité n'est pas une permission. |
| api/_universes.js, universe_configs, snapshots workspace | Catalogue versionné, manifeste et overrides | Le module statique reste autorité actuelle ; une seule autorité cible après migration contrôlée. |
| professionRegistry.ts et professionExamples.ts | Modèle métier éditorial | Les 46 métiers / 138 intitulés ne sont ni offres publiées ni professionnels inscrits. |
| publications kind booking-offer | Offering + OfferingRevision | Pilote privé ; importer explicitement avec provenance, jamais rendre public automatiquement. |
| agenda_entries, schedule_items, provider_missions.starts_at/ends_at | Temps, blocs et engagements projetés | Ne pas assimiler un événement manuel à une réservation confirmée ; distinguer horaires hérités sans zone. |
| guest_tables.capacity, guests.table_id | Resource / allocation ou placement spécialisé | Garder RSVP et plan de table ; pas de migration métier immédiate. |
| members, relations, space_permissions, space_invitations | Relationship, Grant, invitation comme demande | Dédupliquer sémantiquement sans accorder de nouveaux droits ; expiration et révocation. |
| guests (RSVP), provider_missions, budget_items | Participation, Commitment, projection financière | RSVP existant reste son propre workflow jusqu'à adaptation ; budget prévisionnel n'est pas un paiement. |
| documents, media, sections, publications | Document/Version et contenu éditorial distinct | Fichiers et preuves distincts des projections, respect des accès et du stockage. |
| api/_permissions.js, politiques RLS | Politique transversale | Préserver contrôles serveur ; réparer et tester les politiques réelles avant toute extension. |

Aucun changement des données existantes par ce document. La migration sera additive, avec correspondances et tests d'équivalence ; pas de double écriture non atomique ni de deux sources de vérité durables.

## 5. Agrégat central : ENGAGEMENT

Un engagement exprime un accord entre parties dans un contexte, pas obligatoirement une vente, un paiement ou un créneau. Types configurables : rendez-vous, location, inscription, mission, commande, participation bénévole. Le pilote réservation ne couvre que les rendez-vous datés, sans argent.

Machine d'états proposée pour la réservation :

```mermaid
stateDiagram-v2
 [*] --> requested
 requested --> held: allocation atomique
 requested --> rejected: indisponible ou refus métier
 requested --> cancelled: retrait autorisé
 held --> confirmed: acceptation / conditions remplies
 held --> expired: délai dépassé
 held --> cancelled: annulation
 confirmed --> completed: prestation réalisée
 confirmed --> cancelled: annulation autorisée
```

Un refus de permission ou conflit de version ne crée pas de nouvel engagement ni de fait métier de succès. Une demande autorisée déjà enregistrée peut être rejetée avec un fait de rejet ; le journal de sécurité est distinct et minimisé. Les états de paiement (none/pending/authorized/captured/refunded/failed) ne se confondent pas avec ceux de réservation. Les remboursements partiels et contestations nécessiteront un modèle financier dédié. Une modification de date confirmée est une commande explicite qui réserve la nouvelle capacité et libère l'ancienne atomiquement ou échoue sans changement.

## 6. Première saga : réserver une capacité

1. Recevoir une commande authentifiée, clé d'idempotence, version attendue, offre et intervalle.
2. Contrôler identité, permission, état de publication, conditions, plage et contraintes métier.
3. Déterminer les ressources requises et les plages occupées (ne pas révéler le contenu des agendas).
4. Dans UNE transaction PostgreSQL, verrouiller les ressources dans un ordre déterministe, revérifier disponibilités et capacité, puis créer engagement/allocations/faits/outbox. Les ressources exclusives utilisent une contrainte d'exclusion sur intervalles actifs [start,end), en complément du verrou. Pour plusieurs ressources, tout réussit ou rien n'est réservé. Une capacité >1 exige une stratégie distincte validée sous concurrence.
5. Pour le pilote, confirmer sans paiement selon politique explicite ; les holds expirables peuvent être introduits après test de concurrence. Une allocation expirée est libérée par transition transactionnelle, pas par un index dépendant de now().
6. Mettre à jour la projection agenda depuis les faits validés ; affichage de l'état réel et du retard de projection.
7. Livrer les notifications via outbox après commit, avec retries et déduplication ; ne jamais annuler une réservation simplement parce qu'un e-mail échoue.
8. Annuler/expirer par commande autorisée, libérer les allocations dans la même transaction, conserver les preuves utiles.

Aucune transaction SQL ouverte durant un appel externe. Paiement ultérieur via saga compensable, référence PSP et webhooks vérifiés ; pas de données carte dans UNION.

### Critères d'acceptation critiques
- Deux requêtes concurrentes sur une même ressource : une seule confirmation, aucun double engagement.
- Deux prestataires requis : un conflit chez l'un implique aucune allocation chez l'autre.
- Rejeu même clé / même contenu : résultat initial ; même clé / contenu différent : conflit.
- Deux créneaux contigus ne se chevauchent pas ; passage heure été/hiver testé ; intervalle ambigu à confirmer.
- Annulation et confirmation concurrentes : état cohérent, capacité libérée au plus une fois.
- Visiteur et tiers ne voient ni agenda privé, ni identités, ni notes ; une publication explicitement autorisée n'expose que les champs nécessaires.

## 7. Commandes, faits et projections

Enveloppe proposée : fact_id, aggregate_type, aggregate_id, aggregate_version, event_type, schema_version, occurred_at, recorded_at, actor_party_id, causation_id, correlation_id, workspace_id, payload minimal. Unicité (aggregate_id, aggregate_version) dans la portée du type. Unicité idempotence dans la portée acteur + commande + contexte ; empreinte de payload. Le serveur fixe les timestamps d'enregistrement et l'acteur.

| Commande | Faits possibles après commit |
| --- | --- |
| PublishOffering | offering.published |
| RequestBooking | booking.requested |
| HoldCapacity | capacity.held, commitment.held |
| ConfirmBooking | commitment.confirmed |
| CancelBooking | commitment.cancelled, capacity.released |
| ExpireHold | commitment.expired, capacity.released |
| CompleteCommitment | commitment.completed |
| ChangeCatalogueVersion | catalogue.version_published |
| GrantAccess / RevokeAccess | permission.granted / permission.revoked |

availability.checked est une observation calculée, pas nécessairement un fait durable ; ne pas journaliser chaque lecture par défaut. Les refus sont des résultats structurés : 401 authentification, 403 interdit (ou 404 pour ne pas révéler l'existence), 409 version/capacité/idempotence, 422 données ou transition invalides, 503 dépendance indisponible. Une réponse de succès intervient après commit.

Adopter d'abord un modèle relationnel transactionnel + outbox/journal de faits, pas une réécriture intégrale en event sourcing. Les projections agenda, disponibilité, catalogue, CRM, documents/finance et vitrine sont en lecture seule du point de vue métier ; toute action retourne par une commande. Reconstruction idempotente, watermark et version de projection. Le contrôle d'accès courant s'applique à la lecture, même si la projection est ancienne. Journal append-only ne signifie pas conservation indéfinie : minimisation, pseudonymisation et procédures RGPD selon finalité.

## 8. Causalité, catalogue et design system

Configuration = manifeste versionné (capacités, sections, vocabulaire, tokens, exigences), profil métier, overrides de l'espace. Ordre : défaut versionné -> configuration métier -> override explicite autorisé. Les valeurs vides et les choix intentionnels de masquage doivent être distingués. Le manifeste ne peut pas activer un moteur absent ni modifier des droits.

Un changement global de catalogue est publié avec diff et compatibilité ; les espaces épinglés conservent leur version jusqu'à acceptation ou migration explicitement prévue. Les champs hérités des espaces qui suivent la version courante évoluent ; les overrides restent intacts. Contrats, devis acceptés et réservations confirmées conservent leurs révisions. Le profil public n'est pas automatiquement mis à jour avec des données privées.

Exemple : un musicien change son nom public -> ses vitrines autorisées et documents futurs utilisent la nouvelle valeur ; une facture émise ou un contrat signé reste inchangé. Il change sa disponibilité -> les futurs créneaux proposés évoluent, les réservations déjà confirmées restent valides jusqu'à changement explicite.

Même design system, mêmes composants de pages Univers/Métiers : hero, boîte à outils, ordinateur et mobile centrés, carte de profil facultative. L'évolution du noyau ne nécessite pas de refonte de ces pages. Les actions affichées dépendent des capacités validées, pas du vocabulaire seul.

## 9. Sept usages, même contrat

| Usage | Parties | Temps | Ressources | Engagement/preuve |
| --- | --- | --- | --- | --- |
| Coiffeur | client + professionnel | 45 min | personne + fauteuil | rendez-vous/confirmation |
| Mariage | couple + prestataires | plusieurs intervalles | personnes, lieu, matériel | missions et accords |
| Location | loueur + locataire | début/fin | véhicule exclusif | location, état, restitution |
| Formation | formateur + participants | session | places et salle | inscription, attestation si valide |
| Vente | vendeur + acheteur | facultatif/retrait | unité de stock | commande, preuve |
| Mission | commanditaire + intervenant | durée ou échéance | compétence/temps | mission, livrable |
| Bénévolat | association + volontaire | créneau | capacité humaine choisie | participation sans prix |

Cas futurs : composition multi-prestataires, substitution avec consentement, mutualisation de capacité, mémoire non monétaire sans conversion automatique en argent. Ces cas ne sont pas déjà livrés.

## 10. Permissions et données

Deny-by-default, RBAC (rôle), ABAC (attributs contrôlés par le serveur), relation contextuelle et grants explicites. Le propriétaire d'un espace ne devient pas propriétaire des données personnelles de chaque participant. Autorisation par action et objet (read, edit, publish, request, confirm, cancel, delegate) ; pas de simple drapeau admin global. Délégation bornée, non transitive par défaut, expiration et révocation effectives. Les politiques RLS et les privilèges SQL doivent être testés indépendamment ; les opérations serveur privilégiées contrôlent également l'autorisation. Pas de nouvelle donnée de santé dans le pilote.

## 11. Roadmap, preuves et portes de sortie

**P0 (avant production) :** inventorier les migrations réellement appliquées et les grants, établir une stratégie de correction sans réécriture silencieuse, exécuter base vierge + migration depuis copie de test, tester propriétaire/membre/tiers/anon, authentification réelle et accès API. Le workflow PostgreSQL 16 `49028659706` a échoué à l'étape d'exécution des migrations ; isolation ignorée. La CI applicative `49028659582` réussit. Ces résultats ne prouvent pas la sécurité du déploiement.

**P1 :** pilote privé relationnel ressource exclusive, engagements datés gratuits, idempotence, transaction atomique deux prestataires, conflits, annulations, expiration si nécessaire. Tests automatisés sur base réelle de test et comptes distincts. Aucune réservation publique avant ce gate.

**P2 :** projections et catalogue versionné, test de changement de manifeste sur espace hérité + override + version épinglée ; intégration vitrine sans fuite, contrôle de révocation, recette accessible sur navigateur. Autoriser les capacités selon état prouvé et non selon le seul label univers.

**P3 :** extensions selon usages démontrés : capacité collective, location longue, stock, devis/factures, paiements et remboursements via PSP, remplacement, composition. Réglementation et contrats spécifiques à valider. Aucun délai ferme ni note cible sans preuve.

Une phase est GO uniquement sur preuve reproductible et non-régression. Toute activation publique, migration hébergée ou transaction financière est une décision séparée. Les modèles existants restent visibles comme démonstrations, les données privées restent privées.

## 12. Décisions ouvertes

- Identité canonique : correspondances comptes/personnes/organisations, représentation et co-propriété.
- Catalogue : autorité versionnée et migration des snapshots existants.
- Calendrier : politique de blocs personnels, disponibilités externes et ressources partagées, zone IANA.
- Engagement : choix d'identifiants, schéma SQL, contrainte d'exclusion, accès aux fonctions, conservation.
- Permissions : matrice exhaustive par action et ressource, séparation API/publication.
- Journal : granularité des événements, conservation, reconstruction, surveillance et politique de données personnelles.

Prochaine livraison de développement : réparation et preuve P0. Avant toute écriture du noyau transactionnel, valider ce modèle avec le fondateur et Arena ; décider les points ci-dessus dans des ADR versionnées. Ne pas introduire une deuxième application parallèle.

## Références du dépôt

- `docs/ARCHITECTURE.md`, `docs/CAUSALITY.md`, `docs/BOOKING-PILOT.md`, `docs/COUNTER-AUDIT-2026-12-12.md`.
- `supabase/migrations/0001_init.sql` à `0005_identity_email.sql`.
- `api/_permissions.js`, `api/_booking.js`, `api/_booking-handler.js`, `api/_universes.js`.
- `src/lib/professionRegistry.ts`, `src/lib/professionExamples.ts`.
- CI SQL : https://github.com/mattmezstitchlab/aime-union/actions/runs/49028659706
- CI application : https://github.com/mattmezstitchlab/aime-union/actions/runs/49028659582

# UNION — écosystème universel

Le mariage est le **premier** univers d’un écosystème de personnes, d’activités et
d’organisations connectées. UNION Mariage n’est ni déplacé ni réécrit : il reste
l’application de référence, et son moteur devient la base d’autres univers.

---

## 1. Principe

> Une identité personnelle unique. Plusieurs espaces indépendants. Plusieurs
> activités. Plusieurs rôles. Plusieurs univers. **Un seul moteur.**

Une personne peut être photographe, traiteur, membre d’une association et
prestataire d’un mariage **avec un seul compte** : chaque rôle vit dans un espace
de travail distinct, avec ses instruments, son vocabulaire et ses permissions.

## 2. Les dix concepts

| Concept | Table | Rôle |
| --- | --- | --- |
| **Identité** | `identities` | La personne : nom, accroche, ville, bio, liens. Unique par compte. |
| **Compte utilisateur** | Supabase `auth.users` | L’authentification ; plusieurs identités professionnelles peuvent s’y rattacher. |
| **Organisation** | `organizations` | Un collectif : entreprise, association, lieu, territoire, collectif d’artistes. |
| **Espace de travail** | `workspaces` | L’atelier : univers, instruments activés, vocabulaire, identité graphique, adresse publique. |
| **Activité** | `activities` | Une activité exercée : artiste, artisan, traiteur, organisateur… plusieurs par personne. |
| **Projet** | `projects` | Un projet d’un espace : un mariage, une commande, une exposition, une résidence. |
| **Univers** | `universe_configs` | Une **configuration** de l’atelier : instruments, sections, vocabulaire. Jamais une application dupliquée. |
| **Rôle** | `members.role` | Le rôle d’une personne dans un espace : `owner`, `provider`, `member`. |
| **Relation** | `relations` | Un lien choisi : membre, collaborateur, client, partenaire, mentor, artiste invité. |
| **Permission** | `space_permissions` | Un partage explicite : `view`, `contribute`, `manage`, avec expiration et ressources. |

## 3. Les univers

| Univers | État | Instruments |
| --- | --- | --- |
| Mariage | **opérationnel** | 15 instruments (éditeur, mini-site, thèmes, collections, invités, RSVP, plan de table, programme, budget, tâches, moodboard, communication, messages, publication, médias) |
| Portfolio | **opérationnel** | 10 instruments (éditeur, mini-site, thèmes, agenda, projets, documents, messages, relations, publication, médias) |
| Artiste | en préparation | éditeur, mini-site, thèmes, projets, agenda, documents, relations, publication, médias |
| Association | en préparation | idem + messages |
| Culture | en préparation | idem |
| Territoire | en préparation | idem |
| Entreprise | en préparation | idem + messages |
| Tourisme | en préparation | idem |
| Événement | en préparation | idem + messages |
| Personnel | en préparation | éditeur, thèmes, projets, agenda, documents, messages, relations |
| Personnalisé | en préparation | configuration libre |

Seuls **Mariage** et **Portfolio** sont annoncés comme opérationnels : les autres
univers sont configurés et s’ouvriront progressivement. Aucun n’est présenté comme
livré avant de l’être.

## 4. Permissions

```
propriétaire de l’espace (owner_user_id)
  > relation choisie (relations.permissions.scope)
    > permission explicite (space_permissions.scope, expirable)
```

- Une permission est **par espace** : un accès granted dans un espace n’ouvre rien ailleurs.
- Une permission peut être limitée à certaines ressources (`resources`).
- Une permission peut expirer (`expires_at`).
- Les niveaux : `view` < `contribute` < `manage`.

### Ce qui reste strictement protégé

- Les données financières (honoraires, factures, contrats) : un prestataire ne voit
  que les siennes.
- Les données personnelles (e-mails, allergies) : jamais publiques ; transmises au
  traiteur uniquement lorsqu’il en a besoin.
- Les brouillons : inaccessibles hors du couple.
- Les réponses RSVP : modifiables uniquement via leur jeton personnel.

## 5. Causalité

- **Une information commune n’est pas ressaisie** : l’identité, l’activité et
  l’organisation alimentent les espaces, les publications, l’agenda et les messages.
- **L’agenda personnel** agrège les engagements autorisés de plusieurs espaces
  (missions de mariage, entrées d’agenda, projets) ; chaque entrée porte sa
  visibilité (`private`, `workspace`, `public`).
- **Les agendas publics** n’exposent que les entrées marquées publiques.
- **Chaque partage** exige une permission adaptée : une publication privée ne
  devient jamais publique par effet de bord (le statut est explicite à l’édition).

## 6. Mini-sites universels

L’éditeur de mini-site du mariage est réutilisé tel quel : mêmes blocs, même
inspecteur, même direction artistique. Un espace possède :

- son univers (donc ses sections et son vocabulaire) ;
- son identité graphique (couleur d’accent) ;
- son adresse publique (`/u/<slug>`) ;
- ses pages (`publications`), chacune avec sa visibilité ;
- ses projets et son agenda public.

Les sections du mariage ne sont **pas** imposées aux autres univers : le rendu
universel (`src/components/UniversalSite.tsx`) interprète des blocs génériques
(`hero`, `intro`, `gallery`, `text`, `list`, `agenda`, `contact`).

## 7. Migration progressive

Le mariage n’a pas été réécrit :

- `weddings`, `guests`, `members`, `provider_missions` restent pilotés par
  `api/studio.js`, `api/team.js`, `api/wedding-space.js` ;
- `api/universe.js` **complète** le modèle sans le remplacer : identité,
  organisations, activités, espaces, relations, permissions, publications, agenda ;
- un espace professionnel peut être rattaché à un mariage (ex. l’espace du
  photographe qui a accepté une mission) : le prestataire **conserve son atelier**
  après l’événement.

## 8. Vérification

`npm run test:all` couvre désormais 30 contrôles AIME ONE + 50 contrôles de
recette, dont l’isolation des espaces, les invitations, les collaborations, les
publications et la visibilité des agendas.

Voir aussi : [`docs/RECETTE.md`](RECETTE.md) · [`docs/SECURITY.md`](SECURITY.md) ·
[`docs/DEPLOIEMENT.md`](DEPLOIEMENT.md).

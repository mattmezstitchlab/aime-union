# Les douze univers — configuration finale

Un univers est une **configuration** de l’atelier universel : instruments activés,
atelier privé, modèle de vitrine, collections, paramètres, permissions. Jamais une
application dupliquée, jamais douze moteurs.

---

## Identités photographiques

Chaque univers dispose de son propre visuel éditorial
(`public/images/universes/<univers>.jpg`), cohérent avec son activité :

| Univers | Identité photographique |
| --- | --- |
| Mariage | Table dressée, lin ivoire, pivoines |
| Professionnel | Coin de studio, appareil photo, planche-contact |
| Portfolio | Épreuves imprimées, maquette, crayon |
| Artiste | Atelier de peintre, toile, pinceaux |
| Association | Salle associative, chaises, tableau d’affichage |
| Culture | Halle d’exposition, verrière, béton |
| Territoire | Vue aérienne de village, église, rivière |
| Entreprise | Open space, table chêne, fenêtre |
| Tourisme | Terrasse de maison d’hôtes, lac et montagne |
| Événement | Coulisses, scène éclairée, brouillard |
| Personnel | Salle de réunion, tableau, équipe |
| Personnalisé | Espace modulaire vide, atelier neutre |

## Atelier privé (un seul moteur, des jeux d’instruments)

| Univers | Onglets de l’atelier |
| --- | --- |
| Mariage | Tableau de bord · Mariages · Demandes · Missions · Jour J · Agenda · Documents · Budget · Messages · Portfolio · Vitrine · Espaces · Réglages |
| Professionnel | Tableau de bord · Clients · Missions · Agenda · Services · Documents · Collaborations · Honoraires · Messages · Vitrine · Espaces · Réglages |
| Portfolio | Tableau de bord · Projets · Études de cas · Compétences & CV · Candidatures privées · Agenda · Journal · Médias · Vitrine · Espaces · Réglages |
| Artiste | Tableau de bord · Œuvres · Prestations · Dates & disponibilités · Demandes de réservation · Communication · Médias · Vitrine · Espaces · Réglages |
| Association | Tableau de bord · Membres & gouvernance · Bénévoles · Activités · Agenda · Besoins & ressources · Documents · Messages · Vitrine · Espaces · Réglages |
| Culture | Tableau de bord · Programmation · Artistes · Lieux · Publics & médiation · Documents · Budget · Messages · Vitrine · Espaces · Réglages |
| Territoire | Tableau de bord · Cartographie & lieux · Acteurs locaux · Commerces · Patrimoine · Tourisme · Événements · Messages · Portail · Espaces · Réglages |
| Entreprise | Tableau de bord · Équipe · Clients · Projets · Services · Agenda · Documents · Budget · Communication · Site · Espaces · Réglages |
| Tourisme | Tableau de bord · Hébergements · Destinations · Itinéraires · Activités · Demandes · Messages · Vitrine · Espaces · Réglages |
| Événement | Tableau de bord · Participants · Programme · Intervenants · Logistique · Inscriptions · Documents · Budget · Messages · Programme public · Espaces · Réglages |
| Personnel | Tableau de bord · Agenda · Projets · Objectifs · Organisation quotidienne · Documents · Messages · Espaces · Réglages |
| Personnalisé | Tableau de bord · Agenda · Documents · Messages · Vitrine · Espaces · Réglages |

Les univers **Personnel** et **Personnalisé** n’exposent volontairement pas de
vitrine publique ni de collection : ce sont des espaces internes ou vierges.

## Modèles de vitrine

À la création d’un espace, une publication « site » est amorcée avec le modèle de
l’univers : couverture, présentation, liste (prestations, programmation,
parcours…), galerie ou agenda, contact. Tout est ensuite édité visuellement
(textes, images, vidéos, listes, couleurs, typographies) — jamais de JSON.

## Collections

Chaque univers propose ses collections de moodboard : Décoration, Fleurs,
Papeterie, Menu, Photo, Voyage (mariage) ; Clients, Références, Tarification,
Collaborateurs (professionnel) ; Études de cas, Compétences, CV, Candidatures
(portefeuille) ; Œuvres, Commandes, Résidences, Matériaux (artiste) ; Bénévolat,
Ressources, Besoins, Documents (association) ; Programmes, Artistes, Lieux,
Médiation (culture) ; Lieux, Patrimoine, Commerces, Acteurs (territoire) ; Offres,
Clients, Processus, Équipe (entreprise) ; Hébergements, Itinéraires, Activités,
Saisons (tourisme) ; Participants, Intervenants, Logistique, Inscriptions
(événement) ; Objectifs, Rituels, Documents, Confidentiel (personnel) ; À définir
(personnalisé).

## Paramètres et permissions

- **Paramètres** : chaque univers déclare ses réglages propres (date et lieu pour
  le mariage, clients et honoraires pour le professionnel, œuvres et réservations
  pour l’artiste, gouvernance et bénévoles pour l’association, programmation et
  lieux pour la culture, lieux et patrimoine pour le territoire, équipe et
  services pour l’entreprise, hébergements et itinéraires pour le tourisme,
  programme et logistique pour l’événement, objectifs et organisation pour le
  personnel, instruments et vocabulaire pour l’espace personnalisé).
- **Permissions** : `owner` (manage, contribute, view), `provider` (contribute,
  view), `member` (view), `guest` (aucun). Elles sont vérifiées côté serveur, à
  chaque espace, et ne sont jamais partagées entre espaces.

## États

| Univers | Statut |
| --- | --- |
| Mariage | Opérationnel |
| Professionnel | Opérationnel |
| Portfolio | Opérationnel |
| Artiste, Association, Culture, Territoire, Entreprise, Tourisme, Événement, Personnel, Personnalisé | Configuration livrée, ouverture progressive |

Un univers en préparation n’est jamais présenté comme livré : l’accueil, le
catalogue et le sélecteur d’espace portent la mention « en préparation ».

// Fictitious editorial examples only. Never used to seed real user spaces.
import type {UniversalBlock} from '../components/UniversalSite';
import {EXAMPLE_PROFILES,VITRINE_DETAILS} from './vitrineProfiles.ts';
import type {Universe} from './universes';
interface Example {name:string;headline:string;subtitle:string;introTitle:string;intro:string;offerTitle:string;offers:string[][];galleryTitle:string;gallery:string[][];agendaTitle:string;agenda:string[][];contactTitle:string;contact:string}
const EXAMPLES:Record<string,Example> = {
  "professionnel": {
    "name": "Atelier Sillage",
    "headline": "Des idées aux réalisations.",
    "subtitle": "Studio indépendant · Identité, design et communication",
    "introTitle": "Créer avec intention.",
    "intro": "Nous accompagnons les petites structures dans la conception de leur identité, de leurs supports et de leur présence numérique. Chaque mission commence par une conversation, puis devient un projet clair, avec des étapes et des livrables.",
    "offerTitle": "Nos accompagnements",
    "offers": [
      [
        "Identité visuelle",
        "Création · 3 semaines",
        "Positionnement, logo, palette, typographies et guide d’utilisation."
      ],
      [
        "Site vitrine",
        "Design & intégration",
        "Une présence web lisible, adaptée aux mobiles et aux contenus du client."
      ],
      [
        "Direction artistique",
        "Mission ponctuelle",
        "Concept, références, coordination des supports et suivi de fabrication."
      ]
    ],
    "galleryTitle": "Trois projets de studio",
    "gallery": [
      [
        "Sillage / Identité",
        "Une marque éditoriale imaginée autour du mouvement."
      ],
      [
        "Matière / Web",
        "Un concept de site pour une manufacture."
      ],
      [
        "Horizon / Campagne",
        "Une série de supports pour un lancement fictif."
      ]
    ],
    "agendaTitle": "Les prochains rendez-vous",
    "agenda": [
      [
        "Premier échange",
        "Lundi · 10 h",
        "Comprendre les besoins."
      ],
      [
        "Présentation créative",
        "Mercredi · 14 h",
        "Partager les pistes de travail."
      ],
      [
        "Revue de projet",
        "Vendredi · 16 h",
        "Faire le point sur les livrables."
      ]
    ],
    "contactTitle": "Parlons de votre projet",
    "contact": "Exemple de demande : identité, site internet ou campagne. Aucun devis ni rendez-vous réel n’est créé."
  },
  "portefeuille": {
    "name": "Élise Moreau — Portfolio",
    "headline": "Penser. Concevoir. Transmettre.",
    "subtitle": "Designer produit & direction artistique · Portfolio fictif",
    "introTitle": "Une démarche entre usage et émotion.",
    "intro": "Ce portfolio présente un parcours fictif de designer : de la recherche utilisateur à la direction artistique, en passant par le prototypage et la création d’identités visuelles. Les projets sont des concepts de démonstration.",
    "offerTitle": "Études de cas",
    "offers": [
      [
        "ORA — Interface culturelle",
        "UX/UI · Concept",
        "Simplifier l’accès à une programmation culturelle grâce à une navigation par intention."
      ],
      [
        "Ligne — Système graphique",
        "Identité · Concept",
        "Construire une grammaire visuelle adaptable du site à l’affiche."
      ],
      [
        "Épure — Produit numérique",
        "Design produit · Concept",
        "Prototyper un espace de travail organisé autour des projets."
      ]
    ],
    "galleryTitle": "Sélection de travaux",
    "gallery": [
      [
        "01 / Recherche",
        "Cartographier les besoins et les parcours."
      ],
      [
        "02 / Composition",
        "Explorer les formes, les grilles et les couleurs."
      ],
      [
        "03 / Prototype",
        "Mettre les interactions à l’épreuve."
      ]
    ],
    "agendaTitle": "Parcours",
    "agenda": [
      [
        "Recherche & conception",
        "2024",
        "Projet fictif d’interface."
      ],
      [
        "Direction artistique",
        "2025",
        "Recherche éditoriale."
      ],
      [
        "Design system",
        "2026",
        "Expérimentation de composants."
      ]
    ],
    "contactTitle": "Collaborons",
    "contact": "Exemple de prise de contact pour un recrutement, une mission ou une collaboration."
  },
  "artiste": {
    "name": "Noa Rivage",
    "headline": "Entre la matière et la lumière.",
    "subtitle": "Artiste plasticien · Atelier, œuvres et rencontres",
    "introTitle": "Une pratique du regard.",
    "intro": "Dans cet atelier fictif, les installations, les dessins et les recherches photographiques interrogent la relation entre espace, mémoire et lumière. Les séries se construisent au fil des saisons.",
    "offerTitle": "Les séries",
    "offers": [
      [
        "Présences",
        "Installation",
        "Des formes suspendues qui changent au rythme de la lumière."
      ],
      [
        "Fragments",
        "Dessin",
        "Une recherche sur les lignes et les rythmes du quotidien."
      ],
      [
        "Lisières",
        "Photographie",
        "Un dialogue entre paysage et architecture."
      ]
    ],
    "galleryTitle": "Carnet d’atelier",
    "gallery": [
      [
        "Présences I",
        "Étude de composition."
      ],
      [
        "Fragments II",
        "Recherche de matière."
      ],
      [
        "Lisières III",
        "Exploration de lumière."
      ]
    ],
    "agendaTitle": "Expositions et rencontres",
    "agenda": [
      [
        "Atelier ouvert",
        "Mars 2027",
        "Rencontre autour du processus créatif."
      ],
      [
        "Installation Présences",
        "Mai 2027",
        "Présentation fictive d’une série."
      ],
      [
        "Conversation avec le public",
        "Juin 2027",
        "Échange autour des œuvres."
      ]
    ],
    "contactTitle": "Inviter l’artiste",
    "contact": "Exemple de demande d’exposition, de résidence ou de commande artistique."
  },
  "association": {
    "name": "Les Ateliers du Lien",
    "headline": "Faire ensemble, transmettre autrement.",
    "subtitle": "Association fictive · Culture et solidarité",
    "introTitle": "Des générations qui se rencontrent.",
    "intro": "Notre association de démonstration imagine des ateliers de création et de transmission, où chacun peut apporter une compétence, partager un récit ou apprendre une nouvelle pratique. Les activités sont ouvertes à différents âges.",
    "offerTitle": "Nos actions",
    "offers": [
      [
        "Mémoire partagée",
        "Atelier intergénérationnel",
        "Composer un carnet collectif à partir de récits et de souvenirs."
      ],
      [
        "Créer ensemble",
        "Atelier artistique",
        "Expérimenter la photographie, le dessin et la musique."
      ],
      [
        "Coup de main",
        "Bénévolat",
        "Répartir les besoins matériels et les missions du collectif."
      ]
    ],
    "galleryTitle": "La vie du collectif",
    "gallery": [
      [
        "Rencontres",
        "Un temps pour écouter et échanger."
      ],
      [
        "Créations",
        "Des réalisations collectives."
      ],
      [
        "Transmission",
        "Des savoir-faire à partager."
      ]
    ],
    "agendaTitle": "Programme des actions",
    "agenda": [
      [
        "Café des générations",
        "Samedi · 10 h",
        "Accueil et échanges."
      ],
      [
        "Atelier carnet",
        "Mercredi · 14 h",
        "Création collective."
      ],
      [
        "Réunion du collectif",
        "Vendredi · 18 h",
        "Préparer les prochaines actions."
      ]
    ],
    "contactTitle": "Rejoindre le collectif",
    "contact": "Exemple de demande de participation ou de bénévolat. Aucune adhésion ni donation réelle."
  },
  "culture": {
    "name": "La Fabrique des Regards",
    "headline": "Une saison pour voir autrement.",
    "subtitle": "Lieu culturel fictif · Expositions, résidences, médiation",
    "introTitle": "Un lieu de création et de rencontres.",
    "intro": "La Fabrique des Regards propose une saison imaginaire autour de l’image, du geste et de la transmission. Le programme réunit des expositions, des ateliers et des rencontres avec les artistes.",
    "offerTitle": "La programmation",
    "offers": [
      [
        "Matières sensibles",
        "Exposition",
        "Une exploration des textures et des objets."
      ],
      [
        "Le geste et le regard",
        "Résidence",
        "Une recherche artistique ouverte au public."
      ],
      [
        "Regards croisés",
        "Médiation",
        "Des ateliers de découverte pour différents publics."
      ]
    ],
    "galleryTitle": "Dans les coulisses",
    "gallery": [
      [
        "La salle",
        "Une scénographie à découvrir."
      ],
      [
        "La résidence",
        "Le temps de la recherche."
      ],
      [
        "Les rencontres",
        "Un espace de dialogue."
      ]
    ],
    "agendaTitle": "Temps forts de la saison",
    "agenda": [
      [
        "Vernissage",
        "12 mars 2027 · 18 h",
        "Ouverture fictive."
      ],
      [
        "Visite accompagnée",
        "20 mars 2027 · 11 h",
        "Lecture des œuvres."
      ],
      [
        "Rencontre d’artiste",
        "10 avril 2027 · 15 h",
        "Conversation sur la création."
      ]
    ],
    "contactTitle": "Préparer votre visite",
    "contact": "Exemple de demande de visite de groupe ou de médiation. Aucune billetterie active."
  },
  "territoire": {
    "name": "Les Rives imaginaires",
    "headline": "Un territoire, des histoires à vivre.",
    "subtitle": "Portail fictif · Patrimoine, acteurs, commerces et vie locale",
    "introTitle": "Découvrir ce qui nous relie.",
    "intro": "Ce territoire imaginaire réunit des lieux de rencontre, des paysages, des artisans et des initiatives citoyennes. Le portail présente une manière d’organiser les ressources locales sans prétendre être un annuaire réel.",
    "offerTitle": "Les parcours du territoire",
    "offers": [
      [
        "Chemins de mémoire",
        "Patrimoine",
        "Un parcours narratif entre anciens ateliers et lieux de vie."
      ],
      [
        "Rencontres de proximité",
        "Acteurs locaux",
        "Des fiches de présentation pour les métiers et initiatives."
      ],
      [
        "Au fil de l’eau",
        "Nature",
        "Une proposition de promenade et de lecture du paysage."
      ]
    ],
    "galleryTitle": "Visages et paysages",
    "gallery": [
      [
        "Les lieux",
        "Un inventaire de lieux imaginaires."
      ],
      [
        "Les métiers",
        "Des savoir-faire à valoriser."
      ],
      [
        "Les initiatives",
        "Des projets de proximité."
      ]
    ],
    "agendaTitle": "La vie locale",
    "agenda": [
      [
        "Marché des créateurs",
        "Dimanche · 10 h",
        "Exemple de rendez-vous local."
      ],
      [
        "Balade patrimoine",
        "Samedi · 15 h",
        "Exemple de parcours."
      ],
      [
        "Rencontre des acteurs",
        "Jeudi · 18 h",
        "Exemple de réunion."
      ]
    ],
    "contactTitle": "Participer au territoire",
    "contact": "Exemple de proposition d’un lieu, d’une initiative ou d’un événement. Aucune adresse réelle vérifiée."
  },
  "entreprise": {
    "name": "Forma Manufacture",
    "headline": "Des projets utiles, des équipes engagées.",
    "subtitle": "Entreprise fictive · Conception et fabrication",
    "introTitle": "Une méthode de travail commune.",
    "intro": "Forma imagine des objets et des services à partir de besoins concrets. Cette vitrine fictive présente une équipe, ses expertises et les étapes d’accompagnement d’un client, du premier échange à la livraison.",
    "offerTitle": "Nos expertises",
    "offers": [
      [
        "Conseil & stratégie",
        "Phase 01",
        "Clarifier la demande, les contraintes et les objectifs."
      ],
      [
        "Conception",
        "Phase 02",
        "Rechercher, prototyper et valider une solution."
      ],
      [
        "Réalisation",
        "Phase 03",
        "Organiser la fabrication et contrôler les livrables."
      ]
    ],
    "galleryTitle": "Projets & savoir-faire",
    "gallery": [
      [
        "Méthode",
        "Une équipe réunie autour du projet."
      ],
      [
        "Prototype",
        "Une solution à tester."
      ],
      [
        "Réalisation",
        "Un résultat à documenter."
      ]
    ],
    "agendaTitle": "Exemple de cycle projet",
    "agenda": [
      [
        "Réunion de lancement",
        "Semaine 1",
        "Définir le périmètre."
      ],
      [
        "Validation du concept",
        "Semaine 3",
        "Choisir une orientation."
      ],
      [
        "Livraison",
        "Semaine 6",
        "Partager les livrables."
      ]
    ],
    "contactTitle": "Échanger avec notre équipe",
    "contact": "Exemple de demande d’information ou de projet professionnel."
  },
  "tourisme": {
    "name": "Maison des Rives",
    "headline": "S’évader, respirer, découvrir.",
    "subtitle": "Maison d’hôtes fictive · Séjours et expériences",
    "introTitle": "Un autre rythme, au bord de l’eau.",
    "intro": "Imaginez une maison au bord d’un lac, une terrasse au soleil et des journées libres pour explorer les chemins alentours. Maison des Rives est un exemple de vitrine touristique : les séjours, les durées et les activités ci-dessous sont entièrement fictifs.",
    "offerTitle": "Choisissez votre séjour",
    "offers": [
      [
        "L’échappée au lac",
        "2 nuits · Exemple 290 €",
        "Une chambre, deux petits-déjeuners et une promenade libre au bord de l’eau."
      ],
      [
        "Sur la route des savoir-faire",
        "5 jours · Exemple 690 €",
        "Un itinéraire imaginaire entre ateliers, paysages et villages."
      ],
      [
        "Le temps d’une pause",
        "1 journée · Exemple 45 €",
        "Une journée de détente, une découverte locale et un goûter."
      ]
    ],
    "galleryTitle": "Trois façons de s’évader",
    "gallery": [
      [
        "Le matin sur les rives",
        "Se réveiller au rythme du paysage."
      ],
      [
        "Les chemins du lac",
        "Partir à la découverte des alentours."
      ],
      [
        "La terrasse",
        "Prendre le temps de ne rien faire."
      ]
    ],
    "agendaTitle": "Exemple d’une journée",
    "agenda": [
      [
        "Petit-déjeuner",
        "09 h 00",
        "Produits locaux imaginés pour cet exemple."
      ],
      [
        "Balade libre",
        "10 h 30",
        "Découvrir un paysage fictif."
      ],
      [
        "Pause en terrasse",
        "16 h 00",
        "Un moment pour se retrouver."
      ]
    ],
    "contactTitle": "Imaginer votre prochain séjour",
    "contact": "Sélectionnez un séjour pour simuler une demande. Aucune disponibilité réelle, réservation ni paiement."
  },
  "evenement": {
    "name": "Les Rencontres Horizon",
    "headline": "Une journée pour faire émerger des idées.",
    "subtitle": "Événement fictif · Créativité, design et transmission",
    "introTitle": "Des rencontres qui prennent sens.",
    "intro": "Une journée imaginaire pour réunir créateurs, professionnels et curieux autour d’ateliers et de discussions. Le site rassemble le programme, les temps forts et les informations utiles aux participants.",
    "offerTitle": "Les temps forts",
    "offers": [
      [
        "Conférences",
        "Matinée",
        "Des échanges sur la création et les usages numériques."
      ],
      [
        "Ateliers",
        "Après-midi",
        "Des sessions pratiques de composition et de prototypage."
      ],
      [
        "Rencontre collective",
        "Soirée",
        "Un temps pour partager les résultats et les idées."
      ]
    ],
    "galleryTitle": "Les espaces de l’événement",
    "gallery": [
      [
        "La scène",
        "Paroles et présentations."
      ],
      [
        "Le laboratoire",
        "Expériences et ateliers."
      ],
      [
        "Le salon",
        "Rencontres et discussions."
      ]
    ],
    "agendaTitle": "Le conducteur",
    "agenda": [
      [
        "Accueil",
        "09 h 00",
        "Ouverture des portes fictive."
      ],
      [
        "Table ronde",
        "10 h 00",
        "Dialogue entre intervenants."
      ],
      [
        "Ateliers",
        "14 h 00",
        "Travail en groupes."
      ],
      [
        "Restitution",
        "17 h 30",
        "Présentation des créations."
      ]
    ],
    "contactTitle": "Participer aux rencontres",
    "contact": "Exemple de demande de participation. Aucune inscription ou place réelle."
  },
  "personnel": {
    "name": "Mon espace Horizon",
    "headline": "Faire de la place à l’essentiel.",
    "subtitle": "Espace personnel fictif · Temps, projets, inspirations",
    "introTitle": "Une organisation à mon rythme.",
    "intro": "Cet exemple montre une représentation volontairement fictive d’un espace personnel. Les projets, moments et objectifs ne correspondent à aucune personne réelle. Dans un véritable espace, les données restent privées.",
    "offerTitle": "Mes projets",
    "offers": [
      [
        "Apprendre",
        "Objectif personnel",
        "Consacrer deux moments par semaine à une nouvelle pratique."
      ],
      [
        "Créer",
        "Projet libre",
        "Construire un carnet d’idées et de petites réalisations."
      ],
      [
        "Se retrouver",
        "Moments choisis",
        "Réserver du temps aux activités et aux personnes importantes."
      ]
    ],
    "galleryTitle": "Mes inspirations",
    "gallery": [
      [
        "Temps",
        "Choisir ses priorités."
      ],
      [
        "Création",
        "Faire grandir une idée."
      ],
      [
        "Équilibre",
        "Préserver des moments libres."
      ]
    ],
    "agendaTitle": "Ma semaine fictive",
    "agenda": [
      [
        "Moment de création",
        "Lundi · 18 h",
        "Temps réservé."
      ],
      [
        "Lecture",
        "Mercredi · 20 h",
        "Moment calme."
      ],
      [
        "Bilan personnel",
        "Dimanche · 17 h",
        "Préparer la semaine."
      ]
    ],
    "contactTitle": "Mon espace, mes choix",
    "contact": "Exemple privé : aucun partage de données, aucune invitation ni coordonnées personnelles."
  },
  "personnalise": {
    "name": "Projet Latitude",
    "headline": "Un espace pour ce qui n’a pas encore de nom.",
    "subtitle": "Projet libre fictif · Recherche, création, expérimentation",
    "introTitle": "Partir d’une intention.",
    "intro": "Latitude illustre un espace composé librement : une idée, des ressources, des étapes et un récit. Aucun métier n’est imposé. L’utilisateur peut adapter les rubriques à son propre projet.",
    "offerTitle": "Les axes du projet",
    "offers": [
      [
        "Explorer",
        "Recherche",
        "Rassembler des questions, des références et des pistes."
      ],
      [
        "Construire",
        "Prototype",
        "Donner une forme aux idées et documenter les essais."
      ],
      [
        "Partager",
        "Présentation",
        "Préparer une représentation du projet à montrer volontairement."
      ]
    ],
    "galleryTitle": "Le carnet du projet",
    "gallery": [
      [
        "Intention",
        "Le point de départ."
      ],
      [
        "Exploration",
        "Les possibilités."
      ],
      [
        "Composition",
        "Une première forme."
      ]
    ],
    "agendaTitle": "Les prochaines étapes",
    "agenda": [
      [
        "Définir le projet",
        "Étape 01",
        "Écrire l’intention."
      ],
      [
        "Assembler les ressources",
        "Étape 02",
        "Choisir les instruments."
      ],
      [
        "Présenter le résultat",
        "Étape 03",
        "Faire une revue de projet."
      ]
    ],
    "contactTitle": "Composer votre propre espace",
    "contact": "Exemple de configuration libre, sans partage automatique."
  }
};
const EDITORIAL:Record<string,string[]> = {
  "professionnel": [
    "#403b34",
    "Notre méthode de travail",
    "Comprendre avant de dessiner.",
    "Chaque collaboration débute par un entretien de cadrage. Nous formalisons les objectifs, les contraintes et les usages avant d’explorer deux orientations. Une fois la direction retenue, nous réalisons les supports et transmettons les fichiers organisés. Le client conserve une vision claire du projet.",
    "/images/universes/portefeuille.jpg",
    "Une mission en détail",
    "Refonte d’une identité de marque",
    "Pour une manufacture imaginaire, le studio conçoit une identité adaptable au packaging, au web et à la signalétique. Le livrable comprend une grille de composition, une palette et des règles d’usage.",
    "Le suivi",
    "Un point hebdomadaire, une validation à chaque étape et un dossier de livraison.",
    "Les livrables",
    "Logo, système graphique, guide et modèles éditoriaux.",
    "/images/universes/entreprise.jpg",
    "Comment commence une mission ?",
    "Un échange permet de définir les besoins et le périmètre avant toute proposition.",
    "Puis-je demander seulement un site ?",
    "Oui, cet exemple distingue identité, site et accompagnement. Aucun devis réel n’est émis."
  ],
  "portefeuille": [
    "#262d39",
    "Une approche centrée sur les usages",
    "Du premier croquis au prototype.",
    "Le processus commence par une étude des besoins, une cartographie des parcours et un inventaire des contenus. Les choix graphiques sont ensuite testés dans des prototypes adaptés aux écrans. Les études de cas expliquent les décisions plutôt que de présenter seulement des images.",
    "/images/universes/professionnel.jpg",
    "Étude de cas · ORA",
    "Le problème",
    "Une programmation culturelle dense rend la recherche difficile. Le concept propose des entrées par date, lieu et intention.",
    "La solution",
    "Une grille modulaire, des filtres visibles et un calendrier accessible.",
    "Le résultat du concept",
    "Un prototype testable et un système de composants documenté. Aucun chiffre d’usage réel.",
    "/images/universes/culture.jpg",
    "Ces projets ont-ils été commandés ?",
    "Non, les projets sont des concepts fictifs de présentation.",
    "Quelles compétences sont représentées ?",
    "Recherche UX, UI, identité, prototypage et design system."
  ],
  "artiste": [
    "#625043",
    "Derrière les œuvres",
    "Le geste, la matière, le temps.",
    "Le travail alterne collecte de formes, essais de matières et mise en espace. Les séries se répondent : un dessin peut devenir une installation, une photographie devenir le point de départ d’un nouvel objet. Le carnet d’atelier conserve les étapes de cette recherche imaginaire.",
    "/images/universes/culture.jpg",
    "Focus sur une série",
    "Présences",
    "Trois volumes suspendus composent une installation fictive. La lumière transforme leur silhouette au cours de la journée.",
    "Fragments",
    "Une suite de dessins explore les rythmes d’un déplacement.",
    "Lisières",
    "Une étude photographique du seuil entre intérieur et paysage.",
    "/images/universes/portefeuille.jpg",
    "Peut-on visiter l’atelier ?",
    "L’agenda montre des exemples de rencontres, pas de créneaux réservables.",
    "Comment proposer une exposition ?",
    "La simulation permet de choisir une série sans transmettre de coordonnées."
  ],
  "association": [
    "#42604b",
    "Agir à plusieurs",
    "Une place pour chaque génération.",
    "Les rencontres sont organisées autour de petits groupes et d’un temps de restitution. Les bénévoles préparent les supports, accueillent les participants et documentent les créations avec leur accord. Le projet valorise les savoir-faire et la transmission sans imposer de niveau préalable.",
    "/images/universes/association.jpg",
    "Une action en détail",
    "Le carnet des générations",
    "Un atelier de deux heures : chacun choisit un souvenir, l’illustre et partage son récit au groupe.",
    "Le matériel",
    "Papier, crayons, photographies apportées volontairement et supports accessibles.",
    "Le rôle des bénévoles",
    "Accueil, accompagnement et préparation des espaces.",
    "/images/universes/culture.jpg",
    "Faut-il être artiste ?",
    "Non, les activités imaginées sont ouvertes aux débutants.",
    "Puis-je faire un don ?",
    "Non, cette vitrine ne collecte ni dons ni adhésions."
  ],
  "culture": [
    "#593c48",
    "Une saison en trois mouvements",
    "Regarder, comprendre, expérimenter.",
    "La saison fictive croise une exposition de recherche, une résidence d’artiste et un cycle de médiation. Chaque proposition est pensée pour être découverte seul, en famille ou en groupe. Le programme permet de préparer une visite et de repérer les temps forts.",
    "/images/universes/culture.jpg",
    "Focus exposition",
    "Matières sensibles",
    "Un parcours imaginaire en trois salles, autour de la texture, de la lumière et de la transformation.",
    "Visite libre",
    "Un parcours d’environ 45 minutes, avec des textes courts.",
    "Médiation",
    "Un atelier d’observation et de composition après la visite.",
    "/images/universes/artiste.jpg",
    "La billetterie est-elle ouverte ?",
    "Non, il s’agit d’une programmation fictive.",
    "Peut-on préparer une visite de groupe ?",
    "Le parcours montre comment présenter une proposition de médiation."
  ],
  "territoire": [
    "#4c6256",
    "Le territoire par ses habitants",
    "Des lieux et des savoir-faire.",
    "Le portail fictif invite à découvrir une région imaginaire à travers les métiers, les espaces de rencontre et les récits du paysage. Les fiches décrivent ce que pourrait contenir un véritable portail : horaires, accessibilité, histoire et acteurs, sans inventer d’adresse utilisable.",
    "/images/universes/territoire.jpg",
    "Un itinéraire à découvrir",
    "La place des métiers",
    "Point de départ imaginaire : découvrir les gestes des artisans et leur histoire.",
    "Le chemin des rives",
    "Une promenade narrative autour du paysage et de la mémoire.",
    "La maison commune",
    "Un lieu fictif consacré aux rencontres et aux initiatives locales.",
    "/images/universes/tourisme.jpg",
    "Ces lieux existent-ils ?",
    "Non, ils illustrent la structure d’un portail territorial.",
    "Puis-je ajouter une initiative ?",
    "La demande de démonstration montre le principe, sans publication."
  ],
  "entreprise": [
    "#334554",
    "Une organisation lisible",
    "Du besoin au résultat.",
    "Chaque dossier suit une méthode commune : clarifier les objectifs, attribuer les responsabilités, construire un prototype, puis organiser la réalisation. Les équipes disposent d’un langage partagé et de documents de référence. La vitrine explique le savoir-faire sans prétendre présenter de clients réels.",
    "/images/universes/professionnel.jpg",
    "Un projet en détail",
    "Une gamme d’objets modulaires",
    "Concept fictif de mobilier évolutif pour des espaces de travail.",
    "La conception",
    "Études d’usage, choix des matériaux et prototype.",
    "La livraison",
    "Documentation, contrôle des dimensions et guide d’entretien.",
    "/images/universes/portefeuille.jpg",
    "Quels types de demandes ?",
    "Conseil, conception et réalisation de projets, illustrés par cet exemple.",
    "Est-ce une entreprise réelle ?",
    "Non, aucune commande ni facturation n’est possible ici."
  ],
  "tourisme": [
    "#6b5039",
    "L’art de recevoir",
    "Des journées qui respirent.",
    "Imaginez un réveil face au lac, un petit-déjeuner en terrasse, puis une journée rythmée par les promenades et les rencontres. La maison fictive propose trois manières de séjourner : le week-end, l’itinérance ou une pause d’une journée. Les montants sont des illustrations, pas des offres commercialisées.",
    "/images/universes/tourisme.jpg",
    "Une escapade de deux nuits",
    "Jour 1 · Arriver",
    "Installation en fin d’après-midi, découverte de la terrasse et temps libre.",
    "Jour 2 · Explorer",
    "Petit-déjeuner, promenade au bord de l’eau, découverte des métiers locaux et retour en soirée.",
    "Jour 3 · Prendre son temps",
    "Petit-déjeuner tardif et départ à son rythme.",
    "/images/universes/territoire.jpg",
    "Les tarifs sont-ils réservables ?",
    "Non, les tarifs et les disponibilités sont fictifs.",
    "Le séjour comprend-il le transport ?",
    "Dans cet exemple, les déplacements sont libres et non compris."
  ],
  "evenement": [
    "#503b58",
    "Une journée construite ensemble",
    "De l’accueil à la restitution.",
    "Les rencontres fictives associent conférences courtes, ateliers en petits groupes et une restitution collective. Les espaces sont pensés pour favoriser les échanges, avec des pauses entre les sessions. Le conducteur donne une vision complète des moments clés.",
    "/images/universes/evenement.jpg",
    "Une session en détail",
    "Atelier · Construire une idée",
    "Un groupe formule une intention, explore des pistes et réalise une première maquette.",
    "Le matériel",
    "Supports papier et outils de prototypage.",
    "La restitution",
    "Chaque groupe présente son concept en trois minutes.",
    "/images/universes/culture.jpg",
    "Faut-il s’inscrire ?",
    "Aucune inscription réelle : le formulaire est un essai.",
    "Puis-je venir à une seule session ?",
    "Le programme illustre des créneaux séparés, sans réservation."
  ],
  "personnel": [
    "#4d5650",
    "Un temps choisi",
    "Organiser sans tout remplir.",
    "L’espace personnel fictif rassemble des objectifs, des inspirations et des moments réservés. La semaine se construit autour de quelques priorités, tout en gardant des temps libres. Les données réelles d’un utilisateur ne sont jamais affichées dans cet exemple.",
    "/images/universes/personnel.jpg",
    "Mon carnet de la semaine",
    "Une priorité",
    "Terminer une première page du carnet créatif.",
    "Un rendez-vous avec soi",
    "Deux moments de lecture ou de création, sans objectif de performance.",
    "Un bilan",
    "Noter ce qui a fonctionné et ajuster la semaine suivante.",
    "/images/universes/personnalise.jpg",
    "Mes informations sont-elles publiques ?",
    "Non, cet exemple est fictif et ne contient aucune donnée d’un utilisateur.",
    "Puis-je créer mon propre espace ?",
    "Oui, le lien de création conduit vers l’atelier UNION, selon les conditions d’accès."
  ],
  "personnalise": [
    "#39364c",
    "Une méthode ouverte",
    "L’intention avant l’outil.",
    "Le projet libre commence par une question, puis un ensemble de références et d’essais. La structure reste flexible : on peut présenter une recherche, une collection ou un projet collectif, sans imposer un vocabulaire métier. Les contenus ci-dessous montrent une progression possible.",
    "/images/universes/personnalise.jpg",
    "Un laboratoire de projet",
    "Question de départ",
    "Comment rendre une idée visible et partageable ?",
    "Exploration",
    "Recueillir les références, écrire les hypothèses et construire des essais.",
    "Composition",
    "Sélectionner les éléments utiles et préparer une présentation.",
    "/images/universes/portefeuille.jpg",
    "Dois-je choisir un métier ?",
    "Non, le modèle personnalisé est un point de départ libre.",
    "Cet essai modifie-t-il mon compte ?",
    "Non, aucune donnée n’est enregistrée."
  ]
};
export function getUniverseExample(u:Universe):{title:string;accent:string;blocks:UniversalBlock[]}|null {
 const e=EXAMPLES[u.id],r=EDITORIAL[u.id];if(!e||!r)return null;
 const [accent,methodTitle,methodHeadline,methodBody,methodImage,featureTitle,...rest]=r;
 const [featureA,bodyA,featureB,bodyB,featureC,bodyC,featureImage,q1,a1,q2,a2]=rest;
 const items=(rows:string[][])=>rows.map(([title,meta,body])=>({title,meta,body}));
 return {title:e.name,accent,blocks:[
 {type:'hero',eyebrow:u.label+' · Exemple fictif',title:e.headline,subtitle:e.subtitle,image:u.cover,cta:'Découvrir',profile:EXAMPLE_PROFILES[u.id]},
 {type:'intro',layout:'editorial',title:e.introTitle,body:e.intro},
 {type:'list',layout:'editorial',title:e.offerTitle,body:e.subtitle,items:items(e.offers)},
 {type:'intro',layout:'editorial',eyebrow:methodTitle,title:methodHeadline,body:methodBody,image:methodImage},
 {type:'gallery',title:e.galleryTitle,items:e.gallery.map(([title,body],i)=>({title,body,image:[u.cover,methodImage,featureImage][i]}))},
 {type:'list',layout:'editorial',title:featureTitle,body:methodTitle,items:[{title:featureA,body:bodyA,meta:'Découvrir',image:featureImage},{title:featureB,body:bodyB,meta:'Approfondir'},{title:featureC,body:bodyC,meta:'Comprendre'}]},
 {type:'agenda',title:e.agendaTitle,items:items(e.agenda)},
 {type:'list',layout:'editorial',title:'Informations utiles',body:'Les informations qui permettent de choisir, de préparer une rencontre et de comprendre les conditions.',items:(VITRINE_DETAILS[u.id]||[]).map(([title,body])=>({title,body}))},
 {type:'faq',title:'Les questions fréquentes',body:'Informations sur cet exemple et son fonctionnement.',items:[{title:q1,body:a1},{title:q2,body:a2}]},
 {type:'contact',layout:'editorial',title:e.contactTitle,body:e.contact,image:u.cover,items:e.offers.map(([title])=>({title}))}
 ]};
}

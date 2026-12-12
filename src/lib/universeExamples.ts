// Fictitious editorial examples only. Never used to seed real user spaces.
import type {UniversalBlock} from '../components/UniversalSite';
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
export function getUniverseExample(u:Universe):{title:string;blocks:UniversalBlock[]}|null {
 const e=EXAMPLES[u.id];if(!e)return null;
 const items=(rows:string[][])=>rows.map(([title,meta,body])=>({title,meta,body}));
 return {title:e.name,blocks:[
 {type:'hero',eyebrow:u.label+' · Exemple fictif',title:e.headline,subtitle:e.subtitle,image:u.cover,cta:'Découvrir'},
 {type:'intro',title:e.introTitle,body:e.intro},
 {type:'list',title:e.offerTitle,items:items(e.offers)},
 {type:'gallery',title:e.galleryTitle,items:e.gallery.map(([title,body],i)=>({title,body,...(i===0?{image:u.cover}:{})}))},
 {type:'agenda',title:e.agendaTitle,items:items(e.agenda)},
 {type:'contact',title:e.contactTitle,body:e.contact,items:e.offers.map(([title])=>({title}))}
 ]};
}

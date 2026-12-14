export interface VitrineProfile {
 name:string; role?:string; location?:string; description?:string; photo?:string;
}
/** Example-only content, never inferred from or copied into a user's identity. */
export const EXAMPLE_PROFILES:Record<string,VitrineProfile> = {
 mariage:{name:'Camille & Étienne',role:'Les futurs mariés',location:'Annecy · 19 juin 2027',description:'Un jardin, de la musique et les personnes qui comptent.',photo:'/images/hero.jpg'},
 professionnel:{name:'Atelier Sillage',role:'Studio de création indépendant',location:'Sur place et à distance',description:'Identité visuelle, direction artistique et design numérique.'},
 portefeuille:{name:'Élise Moreau',role:'Designer produit',location:'Missions et collaborations',description:'Recherche UX, interfaces et systèmes graphiques.'},
 artiste:{name:'Noa Rivage',role:'Artiste plasticien',location:'Atelier et expositions',description:'Installations, dessins et recherches photographiques.'},
 association:{name:'Les Ateliers du Lien',role:'Collectif associatif',location:'Activités de proximité',description:'Création, solidarité et transmission entre générations.'},
 culture:{name:'La Fabrique des Regards',role:'Équipe de programmation',location:'Lieu culturel fictif',description:'Expositions, résidences et médiation.'},
 territoire:{name:'Les Rives imaginaires',role:'Collectif territorial',location:'Territoire fictif',description:'Patrimoine, initiatives et savoir-faire locaux.'},
 entreprise:{name:'Forma Manufacture',role:'Équipe de conception',location:'Atelier et bureau d’études',description:'Conseil, conception, fabrication.'},
 tourisme:{name:'Maison des Rives',role:'Vos hôtes',location:'Au bord d’un lac imaginaire',description:'Séjours, accueil et expériences locales.'},
 evenement:{name:'Les Rencontres Horizon',role:'Équipe organisatrice',location:'Événement fictif',description:'Conférences, ateliers et échanges.'},
 personnel:{name:'Mon espace Horizon',role:'Profil personnel fictif',description:'Temps choisi, projets et inspirations.'},
 personnalise:{name:'Projet Latitude',role:'Collectif de recherche fictif',description:'Une idée, des ressources, des essais.'},
};
export const VITRINE_DETAILS:Record<string,[string,string][]> = {
 mariage:[['Accueil des invités','Horaires, stationnement, navette et hébergements conseillés.'],['Accessibilité','Indiquer les cheminements, assises, sanitaires et possibilités d’accompagnement.'],['Équipe du mariage','Présenter les intervenants avec leur accord et leurs informations utiles.']],
 professionnel:[['Périmètre','Identité, site vitrine et direction artistique ; périmètre et livrables définis avant engagement.'],['Modalités','Rendez-vous à distance ou en atelier ; délais et tarifs sur proposition.'],['Accessibilité','Préférences de communication et besoins d’adaptation à convenir avant le rendez-vous.'],['Conditions','Devis préalable, droits d’utilisation des créations et calendrier à confirmer.']],
 portefeuille:[['Compétences','Recherche, architecture de l’information, UI, prototypage et design system.'],['Parcours','Études de cas fictives ; missions et formation à renseigner dans une vitrine réelle.'],['Collaboration','Possibilité de présenter son rôle, ses livrables et les outils utilisés.'],['Disponibilité','Préciser le type de mission, le rythme et le mode de collaboration.']],
 artiste:[['Formats','Expositions, résidences, commandes et rencontres.'],['Fiche technique','Dimensions, matériaux, transport et conditions d’installation à préciser pour chaque œuvre.'],['Presse','Biographie, visuels autorisés et dossier de présentation.'],['Accueil','Conditions de visite et besoins d’accessibilité à convenir.']],
 association:[['Participation','Ateliers ouverts aux débutants ; participation adaptée selon les activités.'],['Gouvernance','Rôles, responsables et documents associatifs à publier avec autorisation.'],['Adhésion','Présenter conditions et montant sans collecter de paiement dans cet exemple.'],['Bénévolat','Accueil, animation, préparation et transmission.']],
 culture:[['Publics','Visite individuelle, famille ou groupe.'],['Visite','Durée, jauge, tarifs et horaires propres à chaque proposition.'],['Accessibilité','Décrire accès, médiation adaptée et conditions sensorielles.'],['Billetterie','Aucune place réelle proposée dans cette démonstration.']],
 territoire:[['Acteurs','Fiches artisans, associations, commerces et lieux avec accord de publication.'],['Parcours','Durée, difficulté, mobilité et points d’intérêt à documenter.'],['Services','Horaires et coordonnées vérifiables dans une vraie vitrine.'],['Contribution','Proposer une initiative ou une correction, avant validation éditoriale.']],
 entreprise:[['Expertises','Conseil, conception et réalisation ; périmètre établi au démarrage.'],['Équipe','Présenter les fonctions et contacts professionnels autorisés.'],['Engagements','Documenter les méthodes, garanties et qualifications réellement détenues.'],['Recrutement','Missions et postes à publier uniquement lorsqu’ils sont ouverts.']],
 tourisme:[['Capacité','Exemple : deux personnes par chambre ; aucune disponibilité réelle.'],['Équipements','Terrasse, petit-déjeuner et espaces communs dans ce scénario.'],['Arrivée et départ','Arrivée à partir de 16 h, départ avant 11 h : horaires illustratifs.'],['Accessibilité et conditions','Décrire les marches, accès, animaux, annulation et prestations incluses avant réservation.']],
 evenement:[['Format','Conférences courtes, ateliers et restitution.'],['Intervenants','Biographies, sujets et rôles à publier avec leur accord.'],['Accès','Informations sur le lieu, les transports et les aménagements à confirmer.'],['Participation','Capacité, prix et inscription à documenter ; aucun billet réel.']],
 personnel:[['Ce que je souhaite partager','Une présentation volontaire de mes projets et compétences.'],['Mes préférences','Choix des informations et personnes autorisées à y accéder.'],['Temps disponible','Créneaux partagés seulement sur décision de la personne.'],['Confidentialité','Les informations privées ne sont jamais reprises automatiquement.']],
 personnalise:[['Intention','Définir l’objectif et les destinataires du projet.'],['Ressources','Documents, collections et références sélectionnés.'],['Contributions','Rôles et autorisations à préciser.'],['Publication','Choisir les éléments visibles ; pas de partage automatique.']],
};

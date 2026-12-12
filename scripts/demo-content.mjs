/**
 * Contenu de démonstration du mariage « Camille & Étienne ».
 * Ce contenu vit uniquement dans le script de seed : il n'est jamais injecté
 * dans un projet réel créé par un couple.
 */
export const DEMO_SECTIONS = [
  {
    section_key: 'hero',
    label: 'Couverture',
    sort_order: 1,
    content: {
      kicker: 'Nous nous marions',
      title: 'Camille & Étienne',
      subtitle: '19 juin 2027 · Domaine de la Verrerie, Annecy',
      cta: 'Confirmer ma présence',
      secondary_cta: 'Découvrir',
      image: '/images/hero.jpg',
      overlay: 38,
    },
  },
  {
    section_key: 'intro',
    label: 'Mot d’accueil',
    sort_order: 2,
    content: {
      eyebrow: 'Bienvenue',
      title: 'Un oui, entourés de vous.',
      body: "Nous avons très envie de célébrer ce jour avec les personnes que nous aimons. Ce mini-site réunit tout : le programme, les informations pratiques, la liste de mariage et le formulaire de réponse. Prenez le temps qu'il vous faut, nous sommes là pour chaque question.",
      image: '/images/flowers.jpg',
      signature: 'Camille & Étienne',
    },
  },
  {
    section_key: 'countdown',
    label: 'Compte à rebours',
    sort_order: 3,
    content: {
      eyebrow: 'Le compte à rebours',
      title: 'Nous nous marions dans',
      note: 'Un an exactement. On compte les jours, les heures, et les objections au menu végétarien.',
    },
  },
  {
    section_key: 'story',
    label: 'Notre histoire',
    sort_order: 4,
    content: {
      eyebrow: 'Notre histoire',
      title: 'Trois années, mille petites choses',
      body: "Nous nous sommes rencontrés un jeudi de septembre, dans une file d'attente pour un café qui n'a jamais ouvert. Depuis, tout a tourné autour de la même chose : se retrouver, encore et encore.",
      milestones: [
        { date: 'Septembre 2021', title: 'Un café qui n’a jamais ouvert', text: "Premier rendez-vous, deuxième café, et une promesse tenue depuis." },
        { date: 'Juin 2023', title: 'Le premier appartement', text: "Deux cartons, un chat roux et beaucoup de projets." },
        { date: 'Mars 2026', title: 'La demande', text: "Un midi ordinaire, une question très simple, une réponse immédiate." },
      ],
    },
  },
  {
    section_key: 'gallery',
    label: 'Galerie',
    sort_order: 5,
    content: {
      eyebrow: 'Galerie',
      title: 'Quelques instants volés',
      images: [
        { url: '/images/gallery-1.jpg', caption: 'Un rire qui en dit long' },
        { url: '/images/gallery-2.jpg', caption: 'À l’heure du champagne' },
        { url: '/images/gallery-3.jpg', caption: 'La voiture des mariés' },
        { url: '/images/gallery-4.jpg', caption: 'La piste de danse' },
        { url: '/images/table.jpg', caption: 'La table dressée' },
        { url: '/images/ceremony.jpg', caption: 'Le décor de la cérémonie' },
      ],
    },
  },
  {
    section_key: 'schedule',
    label: 'Programme',
    sort_order: 6,
    content: {
      eyebrow: 'Le programme',
      title: 'Le déroulé de la journée',
      note: 'Les horaires sont indicatifs : nous préférons une ambiance vivante à un minuteur parfait.',
    },
  },
  {
    section_key: 'practical',
    label: 'Informations pratiques',
    sort_order: 7,
    content: {
      eyebrow: 'Informations pratiques',
      title: 'Comment venir, où dormir',
      blocks: [
        { icon: 'car', title: 'En voiture', text: 'Parking gratuit sur le domaine, 120 places. Sortie de l’A40 direction Annecy, 25 minutes.' },
        { icon: 'bus', title: 'En transport', text: 'Ligne 4 depuis la gare d’Annecy, arrêt Verrerie, toutes les 20 minutes de 8h à 19h.' },
        { icon: 'bed', title: 'Où dormir', text: 'Chambres d’hôtes réservées à partir de 140 €. Code promo communiqué dans la confirmation.' },
        { icon: 'utensils', title: 'Repas', text: 'Menu du marché, option végétarienne et sans gluten disponibles.' },
        { icon: 'shirt', title: 'Tenue', text: 'Jardin, chaleur et prairie : baskets acceptées, smoking optionnel.' },
        { icon: 'heart', title: 'Enfants', text: "Une chambre d'enfants est disponible de 16h à 22h, sans supplément." },
      ],
    },
  },
  {
    section_key: 'rsvp',
    label: 'Réponse',
    sort_order: 8,
    content: {
      eyebrow: 'Réponse',
      title: 'Confirmez votre présence',
      body: 'Merci de répondre avant le 15 avril 2027. Un seul formulaire par foyer.',
      deadline: '2027-04-15',
      note: 'Un convive qui ne peut pas venir reste le bienvenu le lendemain, pour le brunch.',
    },
  },
  {
    section_key: 'faq',
    label: 'Questions fréquentes',
    sort_order: 9,
    content: { eyebrow: 'Questions', title: 'Tout ce qu’il faut savoir' },
  },
  {
    section_key: 'registry',
    label: 'Liste de mariage',
    sort_order: 10,
    content: {
      eyebrow: 'Liste de mariage',
      title: 'Notre nouveau départ',
      body: 'Si vous ne savez pas quoi offrir, un voyage ou une contribution à notre premier appartement nous fait vraiment plaisir.',
      items: [
        { label: 'Contribuer à notre voyage de noces', url: 'https://example.com/cagnotte' },
        { label: 'La table de notre premier appart', url: 'https://example.com/table' },
        { label: 'Un dîner pour deux à Annecy', url: 'https://example.com/diner' },
      ],
    },
  },
  {
    section_key: 'guestbook',
    label: 'Livre d’or',
    sort_order: 11,
    content: {
      eyebrow: 'Livre d’or',
      title: 'Laissez-nous un mot',
      body: 'Un mot, une anecdote, un conseil de mariage : tout nous intéresse.',
    },
  },
  {
    section_key: 'contact',
    label: 'Contact',
    sort_order: 12,
    content: {
      eyebrow: 'Contact',
      title: 'Une question ?',
      body: 'Écrivez-nous, on répond sous 48h — promis.',
      email: 'bonjour@camille-et-etienne.fr',
      phone: '+33 6 12 34 56 78',
      address: 'Domaine de la Verrerie, 74000 Annecy',
    },
  },
];

export const DEMO_WEDDING = {
  slug: 'camille-etienne-2027',
  partner_a: 'Camille',
  partner_b: 'Étienne',
  title: 'Camille & Étienne',
  wedding_date: '2027-06-19T15:00:00Z',
  venue: 'Domaine de la Verrerie',
  address: '12 chemin des Verreries',
  city: 'Annecy',
  theme: 'noir',
  accent: '#0a0a0a',
  hero_image: '/images/hero.jpg',
  published: true,
  rsvp_deadline: '2027-04-15',
};

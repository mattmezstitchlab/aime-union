import { Link, useParams } from 'react-router-dom';

const DOCS: Record<string, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  'mentions-legales': {
    title: 'Mentions légales',
    intro:
      'Informations relatives à l’éditeur et à l’hébergement du service UNION, l’atelier de mariage.',
    sections: [
      {
        heading: 'Éditeur du service',
        body:
          'Éditeur : [à compléter — raison sociale, forme, capital social, siège social, RCS]. UNION est un logiciel professionnel de préparation de mariages : création de mini-sites de mariage, gestion des invitations et des réponses, organisation des prestataires, des documents et des budgets.',
      },
      {
        heading: 'Directrice de la publication',
        body: '[à compléter — nom et coordonnées de la personne responsable de la publication].',
      },
      {
        heading: 'Hébergement',
        body:
          'Le front-end et les fonctions serveur sont hébergés par Vercel (États-Unis/Union européenne au choix du client) et/ou Cloudflare, Inc. (Cloudflare Pages). Les données de l’application sont hébergées par Supabase Inc. (Postgres, Auth, Stockage). Les adresses deployed sont indiquées dans les conditions de déploiement techniques.',
      },
      {
        heading: 'Contact',
        body: '[à compléter — e-mail de contact et formulaire de contact].',
      },
      {
        heading: 'Nature du service',
        body:
          'UNION n’est pas une marketplace et ne propose ni paiement, ni transaction financière, ni mise en relation automatisée avec des prestataires. Les relations contractuelles entre les mariés et les prestataires sont conclues directement entre eux. Aucun tarif n’est appliqué par la plateforme.',
      },
    ],
  },
  confidentialite: {
    title: 'Confidentialité',
    intro:
      'Comment UNION traite les données personnelles : invitations, réponses RSVP, allergies, documents et messages.',
    sections: [
      {
        heading: 'Responsable de traitement',
        body: '[à compléter — identité et coordonnées du responsable de traitement].',
      },
      {
        heading: 'Données collectées',
        body:
          'Identité du couple (prénoms, date, lieu), fiches d’invités (nom, e-mail, téléphone, repas, allergies, chant), réponses RSVP, informations alimentaires transmises aux traiteurs, coordonnées des prestataires, documents partagés, messages, journal des dépenses et données de compte (e-mail, identifiant technique).',
      },
      {
        heading: 'Finalités et bases légales',
        body:
          'Exécution du service à la demande des utilisateurs (préparation du mariage, coordination des prestataires), sécurité du service, conservation des données personnelles. Aucune donnée n’est utilisée à des fins publicitaires ni cédée à des tiers.',
      },
      {
        heading: 'Sous-traitants',
        body:
          'Supabase (hébergement de la base de données, authentification et stockage), Vercel et Cloudflare (hébergement), Google Fonts (polices). Les échanges de courriels ne sont pas automatisés : les invitations se partagent manuellement par lien.',
      },
      {
        heading: 'Vos droits',
        body:
          'Accès, rectification, effacement, limitation, opposition, portabilité. L’export complet de vos données est disponible au format JSON depuis les réglages du compte ; la suppression du compte est accessible au même endroit. Les données partagées avec une équipe de mariage restent chez les mariés, qui restent responsables de leur transmission aux prestataires.',
      },
      {
        heading: 'Sécurité',
        body:
          'Accès cloisonnés par mariage, brouillons non publics, réponses RSVP modifiables uniquement via un lien personnel révocable, médias de brouillon réservés aux mariés, limitation de débit des écritures publiques. Les informations relatives aux allergies sont réservées à l’équipe et, lorsqu’il est nécessaire, au traiteur.',
      },
      {
        heading: 'Durées de conservation',
        body:
          'Les données sont conservées tant que le compte est actif. À la suppression du compte, les accès sont révoqués, le profil professionnel est effacé et les mariages dont vous êtes seul propriétaire sont supprimés ; les mariages co-pilotés sont conservés pour l’autre marié(e).',
      },
    ],
  },
  conditions: {
    title: 'Conditions d’utilisation',
    intro: 'Les règles d’utilisation du service UNION.',
    sections: [
      {
        heading: 'Objet',
        body:
          'UNION est un logiciel de préparation de mariages accessible aux couples (espace des mariés), aux professionnels (UNION PRO) et aux invités (mini-site et formulaire RSVP). L’accès est accordé par un compte unique : un même utilisateur peut cumuler plusieurs rôles.',
      },
      {
        heading: 'Compte et sécurité',
        body:
          'Chaque personne dispose de ses identifiants. Les invitations de l’équipe sont des liens sécurisés, révocables et limités au mariage concerné. Toute personne invitée s’engage à préserver la confidentialité des informations partagées (coordonnées, contrats, données alimentaires).',
      },
      {
        heading: 'Obligations des mariés',
        body:
          'Les mariés restent responsables de la diffusion de leur mini-site, de la collecte des réponses RSVP et des informations qu’ils partagent avec leur équipe. UNION ne modère pas les contenus publiés par les utilisateurs.',
      },
      {
        heading: 'Obligations des prestataires',
        body:
          'Les prestataires n’accèdent qu’aux missions qui leur sont confiées et aux informations expressément partagées. Ils ne peuvent ni consulter les contrats, factures ou tarifs d’autres professionnels, ni diffuser les informations auxquelles ils ont accès. Les informations contractuelles ne sont modifiées qu’après accord des parties concernées.',
      },
      {
        heading: 'Invités',
        body:
          'Les invités accèdent uniquement aux contenus publics du mini-site et à leur propre formulaire de réponse, protégé par un lien personnel. Aucune modification de la réponse d’un autre invité n’est possible.',
      },
      {
        heading: 'Disponibilité et interruption',
        body:
          'Le service est fourni « en l’état ». UNION s’efforce d’assurer la continuité et la sauvegarde des données ; aucune interruption ni aucun engagement de niveau de service n’est contractuel à ce stade.',
      },
      {
        heading: 'Suppression du compte',
        body:
          'La suppression est possible à tout moment depuis les réglages. Elle est irréversible pour les données dont vous êtes seul propriétaire (voir la page Confidentialité).',
      },
    ],
  },
};

export default function Legal() {
  const { doc = 'mentions-legales' } = useParams();
  const current = DOCS[doc] || DOCS['mentions-legales'];

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">
            Union
          </Link>
          <nav className="flex gap-5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
            <Link to="/legal/mentions-legales" className="hover:text-ink">
              Mentions
            </Link>
            <Link to="/legal/confidentialite" className="hover:text-ink">
              Confidentialité
            </Link>
            <Link to="/legal/conditions" className="hover:text-ink">
              Conditions
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-5 py-14 sm:px-8 sm:py-20">
        <p className="index-tag mb-4">[{doc.toUpperCase()}]</p>
        <h1 className="text-[2.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[3.6rem]">
          {current.title}
        </h1>
        <p className="mt-6 max-w-2xl text-[1rem] leading-relaxed text-muted">{current.intro}</p>

        <div className="mt-14 border-t border-line">
          {current.sections.map((section) => (
            <section key={section.heading} className="border-b border-line py-7">
              <h2 className="text-[1.15rem] font-bold uppercase tracking-[-0.02em]">{section.heading}</h2>
              <p className="mt-3 max-w-3xl text-[0.94rem] leading-relaxed text-muted">{section.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-10 border border-dashed border-line px-4 py-3 text-[0.8rem] leading-relaxed text-muted">
          Les mentions entre crochets signalent les informations à compléter avant mise en production
          (identité de l’éditeur, coordonnées, hébergeur retenu pour l’instance).
        </p>
      </main>

      <footer className="border-t border-line px-5 py-10 text-center text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted">
        Union — l’atelier de mariage
      </footer>
    </div>
  );
}

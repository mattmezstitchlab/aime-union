import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardList,
  Heart,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Mail,
  MessageSquare,
  Palette,
  Send,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';

const TOOLS = [
  { icon: Palette, title: 'Éditeur de mini-site', text: 'Hero, histoire, galerie, programme, infos pratiques, FAQ, liste de mariage : chaque section se modifie en direct.' },
  { icon: Users, title: 'Liste d’invités & RSVP', text: 'Importez vos contacts, suivez les réponses en temps réel, attribuez les places de chaque convive et relancez les absents.' },
  { icon: ClipboardList, title: 'Plan de table', text: 'Glissez-déposez vos invités dans les tables, suivez les capacités et les convives à part.' },
  { icon: CalendarDays, title: 'Programme du jour', text: 'Cérémonie, cocktail, dîner, danses : le déroulé affiché sur le site et dans vos e-mails.' },
  { icon: ListChecks, title: 'Check-list', text: 'Toutes les tâches à faire avant le grand jour, avec échéances, priorités et progression.' },
  { icon: Wallet, title: 'Budget', text: 'Catégories, devis, acomptes et dépenses réelles : le budget tient dans un seul tableau.' },
  { icon: Send, title: 'Studio de communication', text: 'Save the date, invitation, relance, message de table : des textes prêts à envoyer, personnalisés.' },
  { icon: Lightbulb, title: 'Carnet d’idées', text: 'Un moodboard pour les décorations, le menu, les prestataires et les photos de référence.' },
  { icon: MessageSquare, title: 'Livre d’or & messages', text: 'Les mots laissés par vos invités arrivent dans votre atelier, centralisés.' },
  { icon: Mail, title: 'Publication & partage', text: 'Publiez votre mini-site, copiez le lien d’invitation, gardez le contrôle des accès.' },
  { icon: LayoutDashboard, title: 'Tableau de bord', text: 'Jours restants, taux de réponse, dépenses, tâches : l’état du mariage en un coup d’œil.' },
  { icon: Heart, title: 'Liste de mariage', text: 'Cagnottes et cadeaux intégrés à votre liste, avec un lien direct depuis le site.' },
];

const STEPS = [
  {
    number: '01',
    title: 'Créez votre atelier',
    text: 'Deux minutes : vos noms, la date, le lieu. Union installe un mini-site complet, prêt à personnaliser.',
  },
  {
    number: '02',
    title: 'Personnalisez & invitez',
    text: 'Choisissez un thème, ajoutez vos photos, votre histoire, puis importez votre liste d’invités.',
  },
  {
    number: '03',
    title: 'Répondez & fêtez',
    text: 'Les réponses arrivent en direct, le plan de table se remplit, le budget reste sous contrôle.',
  },
];

const JOURNAL = [
  {
    date: 'Mai 12, 2027',
    title: 'Le menu définitif, validé avec le traiteur',
    image: '/images/table.jpg',
  },
  {
    date: 'Avr. 02, 2027',
    title: 'Ce que l’on emporte (et ce qu’on laisse) pour la cérémonie',
    image: '/images/ceremony.jpg',
  },
  {
    date: 'Fév. 18, 2027',
    title: 'Choisir un lieu qui tient dans une seule journée',
    image: '/images/venue.jpg',
  },
  {
    date: 'Jan. 05, 2027',
    title: 'How to write invitations that people actually answer',
    image: '/images/gallery-4.jpg',
  },
  {
    date: 'Nov. 22, 2026',
    title: 'Sixteen months out: the master checklist',
    image: '/images/gallery-1.jpg',
  },
  {
    date: 'Oct. 09, 2026',
    title: 'Photographier un mariage sans le voler aux invités',
    image: '/images/gallery-3.jpg',
  },
];

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
          scrolled ? 'border-line bg-white text-ink' : 'border-white/15 text-white'
        }`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <span className="text-[1rem] font-extrabold uppercase tracking-[-0.02em]">Union</span>
          <nav className="hidden items-center gap-8 text-[0.66rem] font-semibold uppercase tracking-[0.18em] md:flex">
            <a href="#outils" className="transition-opacity hover:opacity-60">
              Outils
            </a>
            <a href="#journal" className="transition-opacity hover:opacity-60">
              Journal
            </a>
            <a href="#methode" className="transition-opacity hover:opacity-60">
              Méthode
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/connexion?next=/studio"
              className="hidden text-[0.66rem] font-semibold uppercase tracking-[0.18em] transition-opacity hover:opacity-60 sm:inline"
            >
              Se connecter
            </Link>
            <Link
              to="/connexion?next=/studio"
              className={`border px-4 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] transition-colors ${
                scrolled
                  ? 'border-ink bg-ink text-white hover:bg-[#242422]'
                  : 'border-white bg-white text-ink hover:bg-transparent hover:text-white'
              }`}
            >
              Créer mon atelier
            </Link>
          </div>
        </div>
      </header>

      <section className="relative flex min-h-[92vh] items-end overflow-hidden">
        <img src="/images/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,.62),rgba(8,8,8,.24)_45%,rgba(8,8,8,.8))]" />
        <div className="gridlines gridlines-light" />
        <div className="grain" />

        <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-10 pt-40 text-white sm:px-8">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-white/80"
          >
            L’atelier des mariés
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="max-w-[13ch] text-[3.2rem] font-extrabold uppercase leading-[0.86] tracking-[-0.055em] sm:text-[7rem]"
          >
            Tout le mariage, dans un seul atelier.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="mt-8 max-w-xl text-[1rem] leading-relaxed text-white/85"
          >
            Mini-site de mariage, RSVP, liste d’invités, plan de table, programme, budget et
            communication : Union rassemble tout ce dont un couple a besoin, du premier save the date au
            dernier merci.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/connexion?next=/studio"
              className="inline-flex items-center gap-2.5 bg-white px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/85"
            >
              Commencer mon mini-site <ArrowRight size={14} />
            </Link>
            <Link
              to="/site/demonstration"
              className="inline-flex items-center gap-2.5 border border-white/60 px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white/10"
            >
              Voir le mariage de démonstration
            </Link>
          </motion.div>

          <div className="mt-14 grid grid-cols-2 border-t border-white/25 sm:grid-cols-4">
            {[
              { label: 'Ateliers', value: '12' },
              { label: 'Organisation', value: 'Jour J' },
              { label: 'Fichiers Excel', value: '0' },
              { label: 'Mini-site', value: '12 sections' },
            ].map((item) => (
              <div key={item.label} className="border-r border-white/20 py-4 pr-4 last:border-r-0">
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-white/60">
                  {item.label}
                </p>
                <p className="mt-1.5 text-[1.1rem] font-bold uppercase tracking-[-0.02em]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="outils" className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1500px]">
          <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[4.4rem]">
                La boîte à outils.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-3">
              <p className="index-tag mb-4">[12]</p>
              <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
                Plus de fichiers dispersés, plus de groupes confondus. Chaque outil d’Union alimente le
                même mini-site et les mêmes listes.
              </p>
            </div>
          </div>

          <div className="mt-14 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((tool, index) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.title}
                  className="group border-b border-r border-line px-5 py-8 transition-colors hover:bg-sand"
                >
                  <div className="flex items-start justify-between">
                    <Icon size={18} strokeWidth={1.6} />
                    <span className="index-tag">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-7 text-[1.1rem] font-bold uppercase tracking-[-0.02em]">{tool.title}</h3>
                  <p className="mt-3 max-w-sm text-[0.87rem] leading-relaxed text-muted">{tool.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="journal" className="bg-sand px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1500px]">
          <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[4.4rem]">
                Le journal des mariés.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-3">
              <p className="index-tag mb-4">[06]</p>
              <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
                Conseils, modèles et retours d’expérience pour organiser un mariage sans y passer ses
                soirées.
              </p>
            </div>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNAL.map((post) => (
              <article key={post.title} className="group">
                <div className="overflow-hidden">
                  <img
                    src={post.image}
                    alt=""
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    style={{ filter: 'grayscale(0.14) contrast(1.04)' }}
                  />
                </div>
                <p className="mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">
                  {post.date}
                </p>
                <h3 className="mt-2 text-[1.1rem] font-semibold leading-snug tracking-[-0.01em]">{post.title}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="minisite" className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-[1500px] items-center gap-14 lg:grid-cols-2">
          <div className="border-t border-line pt-8">
            <p className="index-tag mb-4">[MINI-SITE]</p>
            <h2 className="text-[2.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[3.6rem]">
              Un site que vos invités regardent vraiment.
            </h2>
            <p className="mt-7 max-w-lg text-[1rem] leading-relaxed text-muted">
              Couverture pleine page, compte à rebours en direct, votre histoire, la galerie photo, le
              programme, l’accès au domaine, les FAQs, la liste de mariage et le formulaire de réponse :
              tout est éditable en direct, sans coder.
            </p>
            <ul className="mt-9 space-y-0 border-t border-line">
              {[
                'Cinq directions artistiques au choix, palettes et typographies réglables',
                'Importez vos photos ou piochez dans nos images de démonstration',
                'Formulaire RSVP avec repas, allergies, chanson et groupe d’invités',
                'Compte à rebours en direct, mis à jour chaque seconde',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 border-b border-line py-4 text-[0.92rem]">
                  <Check size={15} className="mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to="/connexion?next=/studio"
              className="mt-10 inline-flex items-center gap-2.5 bg-ink px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#242422]"
            >
              Ouvrir l’atelier <ArrowRight size={14} />
            </Link>
          </div>

          <div className="border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-muted">
                Camille & Étienne
              </span>
              <span className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-line" />
                <span className="h-2 w-2 rounded-full bg-line" />
                <span className="h-2 w-2 rounded-full bg-line" />
              </span>
            </div>
            <img src="/images/venue.jpg" alt="" className="aspect-[16/9] w-full object-cover" />
            <div className="space-y-0 border-t border-line">
              {[
                { label: 'Programme', value: '15 h 30 — Cérémonie civile' },
                { label: 'Lieu', value: 'Jardin du domaine' },
                { label: 'Dîner', value: '20 h 00 — La grande cour' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between border-b border-line px-5 py-3.5">
                  <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted">
                    {row.label}
                  </span>
                  <span className="text-[0.85rem] font-medium">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
              <span className="text-[0.66rem] font-semibold uppercase tracking-[0.16em]">Confirmer ma présence</span>
              <ArrowRight size={14} />
            </div>
          </div>
        </div>
      </section>

      <section id="methode" className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1500px]">
          <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[4.4rem]">
                Trois étapes.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-3">
              <p className="index-tag mb-4">[03]</p>
              <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
                Un mariage plus léger, un seul outil, une seule source de vérité.
              </p>
            </div>
          </div>

          <div className="mt-14 grid border-t border-line lg:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="border-b border-r border-line px-5 py-10 last:border-r-0">
                <p className="text-[2.6rem] font-extrabold leading-none tracking-[-0.05em] text-line">{step.number}</p>
                <h3 className="mt-7 text-[1.25rem] font-bold uppercase tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-3 max-w-sm text-[0.9rem] leading-relaxed text-muted">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink px-5 py-24 text-white sm:px-8">
        <img src="/images/gallery-4.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="gridlines gridlines-light" />
        <div className="relative mx-auto max-w-[1500px]">
          <p className="index-tag mb-6 !text-white/50">[INVITATION]</p>
          <h2 className="max-w-[16ch] text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[5rem]">
            Votre site de mariage mérite mieux qu’un PDF.
          </h2>
          <p className="mt-8 max-w-xl text-[1rem] leading-relaxed text-white/70">
            Créez votre atelier, partagez le lien, et recevez les réponses de vos invités en quelques
            minutes.
          </p>
          <Link
            to="/connexion?next=/studio"
            className="mt-10 inline-flex items-center gap-2.5 bg-white px-8 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/85"
          >
            Créer mon atelier <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-line px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-[1.4rem] font-extrabold uppercase tracking-[-0.03em]">Union</p>
            <p className="mt-2 text-[0.78rem] text-muted">
              L’atelier de mariage — mini-site, RSVP & organisation.
            </p>
          </div>
          <div className="flex gap-8 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
            <Link to="/connexion?next=/studio" className="hover:text-ink">
              Connexion
            </Link>
            <a href="#outils" className="hover:text-ink">
              Outils
            </a>
            <a href="#journal" className="hover:text-ink">
              Journal
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

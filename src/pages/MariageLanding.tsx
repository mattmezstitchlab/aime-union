import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UNIVERSES, universeLandingPath, universeExamplePath, universeStartPath, universeHeroImage, type Universe } from '../lib/universes';
import UniverseDevicePreview from '../components/UniverseDevicePreview';
import WorkshopOverview from '../components/WorkshopOverview';
import JournalSection from '../components/JournalSection';
import type {PROFESSIONS} from '../lib/professionRegistry';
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
  Briefcase,
  FileText,
  Image,
  Settings,
  Users,
  Wallet,
} from 'lucide-react';

const WEDDING_TOOLS = [
  { icon: Palette, title: 'Éditeur de mini-site', text: 'Hero, histoire, galerie, programme, infos pratiques, FAQ, liste de mariage : chaque section se modifie en direct.' },
  { icon: Users, title: 'Liste d’invités & RSVP', text: 'Enregistrez vos invités, leurs réponses et leurs places. Préparez les relances ; la réponse publique reste fermée.' },
  { icon: ClipboardList, title: 'Plan de table', text: 'Glissez-déposez vos invités dans les tables, suivez les capacités et les convives à part.' },
  { icon: CalendarDays, title: 'Programme du jour', text: 'Cérémonie, cocktail, dîner, danses : le déroulé affiché sur le site et dans vos e-mails.' },
  { icon: ListChecks, title: 'Check-list', text: 'Toutes les tâches à faire avant le grand jour, avec échéances, priorités et progression.' },
  { icon: Wallet, title: 'Budget', text: 'Catégories, devis, acomptes et dépenses réelles : le budget tient dans un seul tableau.' },
  { icon: Send, title: 'Studio de communication', text: 'Save the date, invitation, relance, message de table : des textes prêts à envoyer, personnalisés.' },
  { icon: Lightbulb, title: 'Carnet d’idées', text: 'Un moodboard pour les décorations, le menu, les prestataires et les photos de référence.' },
  { icon: MessageSquare, title: 'Livre d’or & messages', text: 'Les mots laissés par vos invités arrivent dans votre atelier, centralisés.' },
  { icon: Mail, title: 'Publication & partage', text: 'Enregistrez votre mini-site et consultez son aperçu privé. Publication et invitations sous réserve d’activation.' },
  { icon: LayoutDashboard, title: 'Tableau de bord', text: 'Jours restants, taux de réponse, dépenses, tâches : l’état du mariage en un coup d’œil.' },
  { icon: Heart, title: 'Liste de mariage', text: 'Composez une liste de cadeaux et de liens ; UNION ne collecte aucun paiement.' },
];

const WEDDING_STEPS = [
  {
    number: '01',
    title: 'Créez votre atelier',
    text: 'Deux minutes : vos noms, la date, le lieu. Union installe un mini-site complet, prêt à personnaliser.',
  },
  {
    number: '02',
    title: 'Personnalisez & organisez',
    text: 'Choisissez un thème, ajoutez vos photos, votre histoire, puis renseignez votre liste d’invités.',
  },
  {
    number: '03',
    title: 'Répondez & fêtez',
    text: 'Renseignez les réponses, organisez le plan de table et suivez votre budget dans votre espace privé.',
  },
];

const HEADLINES: Record<string,string> = {
  professionnel:'Tout votre métier, dans un seul atelier.',
  portefeuille:'Tout votre parcours, dans un seul portfolio.',
  artiste:'Votre art, de l’atelier à la scène.',
  association:'Toutes vos actions, dans un même espace.',
  culture:'Une saison, des artistes, des publics.',
  territoire:'Un territoire, mille liens.',
  entreprise:'Vos projets, vos équipes, un atelier.',
  tourisme:'Donnez envie de découvrir.',
  evenement:'Tout votre événement, dans un seul atelier.',
  personnel:'Votre temps, vos projets, votre espace.',
  personnalise:'Un atelier à votre image.',
};
const TOOL_INFO:Record<string,{icon:typeof Palette;text:string}>={
  '/pro':{icon:LayoutDashboard,text:'Le point de départ de votre atelier et de ses informations.'},
  '/pro/mariages':{icon:Briefcase,text:'Une vue de travail pour organiser les dossiers et projets de votre univers.'},
  '/pro/missions':{icon:ClipboardList,text:'Un espace de suivi des missions et des interventions.'},
  '/pro/agenda':{icon:CalendarDays,text:'Les rendez-vous et les moments de votre activité. Fonctions métier à valider.'},
  '/pro/portfolio':{icon:Image,text:'Une représentation de vos références et de vos réalisations.'},
  '/pro/documents':{icon:FileText,text:'Un espace prévu pour retrouver les ressources et documents utiles.'},
  '/pro/demandes':{icon:Users,text:'Le volet des relations et demandes. Collaboration en cours de validation.'},
  '/pro/budget':{icon:Wallet,text:'Le volet des montants et du suivi des dépenses.'},
  '/pro/messages':{icon:MessageSquare,text:'Le volet des échanges. Envoi externe non garanti.'},
  '/pro/mini-site':{icon:Palette,text:'Composez une vitrine à partir de blocs, de textes et de visuels. Aperçu privé.'},
  '/pro/espaces':{icon:Sparkles,text:'Retrouvez vos espaces et vos différentes activités.'},
  '/pro/reglages':{icon:Settings,text:'Les paramètres associés à votre activité.'},
};
export default function Landing() {
  return <UniverseProductLanding universe={UNIVERSES.find(u=>u.id==='mariage')!}/>;
}

export function UniverseProductLanding({universe,profession}:{universe:Universe;profession?:typeof PROFESSIONS[number]}) {
  const wedding=!profession&&universe.id==='mariage';
  const destination=universeStartPath(profession&&universe.id==='mariage'?'professionnel':universe.id)+(profession?'&profession='+encodeURIComponent(profession.id):'');
  const example=profession?'/metiers/'+profession.id+'/exemple':universeExamplePath(universe.id);
  const label=profession?.label||universe.label;
  const bookingPath=profession?'/booking?profession='+encodeURIComponent(profession.id):'/booking';
  const tools=profession?[{icon:Palette,title:'Vitrine & identité',text:'Présentez votre activité, vos informations et vos visuels.'},{icon:CalendarDays,title:'Booking privé',text:'Préparez vos prestations et comparez les créneaux de votre agenda.'},{icon:Users,title:'Compte unique',text:'Retrouvez vos différents espaces depuis la même identité.'},...profession.fields.map(title=>({icon:ClipboardList,title,text:'Information propre au métier, à renseigner dans votre vitrine.'}))]:wedding?WEDDING_TOOLS:(universe.workshop||[]).map(entry=>({title:entry.label,...(TOOL_INFO[entry.route]||{icon:Palette,text:'Instrument configuré pour cet univers.'})}));
  const steps=wedding?WEDDING_STEPS:[
    {number:'01',title:'Créez votre espace',text:'Connectez-vous avec votre compte UNION. Nommez votre espace dans cet univers.'},
    {number:'02',title:'Personnalisez votre atelier',text:'Choisissez vos contenus, vos médias et votre identité visuelle.'},
    {number:'03',title:'Organisez votre activité',text:'Retrouvez vos espaces privés. Les fonctions de partage et de collaboration sont activées après validation.'},
  ];
  const stats=profession?[{label:'Famille',value:profession.family},{label:'Prestations modèles',value:String(profession.offers.length)},{label:'Compte',value:'Unique'},{label:'Réservation',value:'Pilote privé'}]:wedding?[{label:'Boîte à outils',value:String(tools.length)},{label:'Organisation',value:'Jour J'},{label:'Mini-site',value:'12 sections'},{label:'Compte',value:'Unique'}]:[
    {label:'Univers',value:universe.label},{label:'Boîte à outils',value:String(tools.length)},{label:'Compte',value:'Unique'},{label:'État',value:'En validation'},
  ];
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <a className="union-skip-link" href="#union-main-content">Aller au contenu principal</a>
      <header
        className={`sticky inset-x-0 top-[76px] z-40 border-b transition-colors duration-300 ${
          scrolled ? 'border-line bg-white text-ink' : 'border-white/15 text-white'
        }`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <Link to="/" className="text-[1rem] font-extrabold uppercase tracking-[-0.02em]">Union</Link>
          <nav className="hidden items-center gap-8 text-[0.66rem] font-semibold uppercase tracking-[0.18em] md:flex">
            <a href="#outils" className="transition-opacity hover:opacity-60">
              Outils
            </a>
            <a href="#minisite" className="transition-opacity hover:opacity-60">Modèle</a>
            <a href="#atelier" className="transition-opacity hover:opacity-60">Atelier</a>
            <a href="#journal" className="transition-opacity hover:opacity-60">Journal</a>
            <Link to={profession?"/metiers":"/univers"} className="transition-opacity hover:opacity-60">{profession?"Métiers":"Univers"}</Link>
            <a href="#methode" className="transition-opacity hover:opacity-60">
              Méthode
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to={destination}
              className="hidden text-[0.66rem] font-semibold uppercase tracking-[0.18em] transition-opacity hover:opacity-60 sm:inline"
            >
              Se connecter
            </Link>
            <Link
              to={destination}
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

      <section id="union-main-content" tabIndex={-1} aria-label="Présentation" className="relative flex min-h-[92vh] items-end overflow-hidden">
        <img src={profession?universe.cover:universeHeroImage(universe)} alt="" className="absolute inset-0 h-full w-full object-cover" />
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
            {profession?'L’atelier métier · '+profession.family:wedding?'L’atelier des mariés':'L’atelier · '+universe.label}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="max-w-[13ch] text-[3.2rem] font-extrabold uppercase leading-[0.86] tracking-[-0.055em] sm:text-[7rem]"
          >
            {profession?profession.label:wedding?'Tout le mariage, dans un seul atelier.':HEADLINES[universe.id]||universe.signature}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="mt-8 max-w-xl text-[1rem] leading-relaxed text-white/85"
          >
            {profession?'Votre savoir-faire, votre vitrine et vos prestations dans un même atelier. Un compte UNION pour organiser vos activités.':wedding?'Mini-site de mariage, RSVP, liste d’invités, plan de table, programme, budget et communication : Union rassemble les outils du couple, du premier save the date au dernier merci.':universe.summary}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Link
              to={destination}
              className="inline-flex items-center gap-2.5 bg-white px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/85"
            >
              {wedding?'Commencer mon mini-site':'Créer mon espace'} <ArrowRight size={14} />
            </Link>
            <a
              href="#minisite"
              className="inline-flex items-center gap-2.5 border border-white/60 px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white/10"
            >
              Voir le modèle
            </a>
          </motion.div>

          <div className="mt-14 grid grid-cols-2 border-t border-white/25 sm:grid-cols-4">
            {stats.map((item) => (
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

      <section id="outils" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1500px]">
          <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[4.4rem]">
                La boîte à outils.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-3">
              <p className="index-tag mb-4">[{String(tools.length).padStart(2,'0')}]</p>
              <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
                {profession?'Les outils communs et les informations indispensables à votre métier. Booking reste un pilote privé.':wedding?'Retrouvez vos outils dans le même atelier. La publication et les réponses invités restent en validation.':'Les instruments et les vues de travail de cet univers, dans un même espace. La disponibilité des fonctions métier reste à valider.'}
              </p>
            </div>
          </div>

          <div className="mt-14 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool, index) => {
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

      <section id="minisite" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1500px]">
          <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="index-tag mb-4">[MINI-SITE]</p>
              <h2 className="text-[2.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[3.6rem]">
                {profession?'Votre métier mérite sa vitrine.':wedding?'Un site que vos invités regardent vraiment.':'Un espace qui vous ressemble.'}
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-3">
              <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
                Découvrez la structure du modèle sur ordinateur et sur mobile. Les informations sont à renseigner dans votre propre espace, sans données personnelles préremplies.
              </p>
            </div>
          </div>
          <UniverseDevicePreview key={profession?.id||universe.id} examplePath={example} title={wedding?'Votre mariage':label}/>
          {profession&&<div className="mt-8 text-center"><Link to={example} className="text-sm font-semibold underline">Ouvrir le modèle de vitrine en pleine page</Link></div>}
          <div className="mx-auto mt-12 max-w-3xl">
            <ul className="grid gap-x-8 border-t border-line sm:grid-cols-2">
              {(profession?profession.offers:wedding?[
                'Directions artistiques, palettes et typographies réglables',
                'Photos et galeries personnalisables',
                'Réponses des invités après activation de la publication',
                'Compte à rebours et programme',
              ]:(universe.collections||[]).map(c=>'Collection · '+c)).map(item=><li key={item} className="flex items-start gap-3 border-b border-line py-4 text-[0.92rem]"><Check size={15} className="mt-0.5 shrink-0"/>{item}</li>)}
            </ul>
            <div className="mt-8 flex justify-center"><Link to={destination} className="inline-flex items-center gap-2.5 bg-ink px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#242422]">Ouvrir l’atelier <ArrowRight size={14}/></Link></div>
          </div>
        </div>
      </section>

      <WorkshopOverview universe={wedding?'mariage':profession&&universe.id==='mariage'?'professionnel':universe.id} profession={profession}/>

      <JournalSection kind={profession?'metiers':'univers'} id={profession?.id||universe.id}/>

      {!profession&&(wedding||universe.id==='professionnel'||universe.id==='artiste'||universe.id==='evenement')&&<section className="border-t border-line px-5 py-12 sm:px-8"><div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-5"><div><p className="index-tag">LES MÉTIERS</p><h2 className="mt-3 text-2xl font-extrabold uppercase">Des vitrines adaptées à chaque activité.</h2><p className="mt-2 text-sm text-muted">Découvrez les métiers et leurs informations essentielles.</p></div><Link to="/metiers" className="inline-flex items-center gap-3 border border-ink px-5 py-3 text-xs font-semibold uppercase">Explorer les métiers <ArrowRight size={14}/></Link></div></section>}
      {profession&&<section className="border-t border-line px-5 py-12 sm:px-8"><div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-5"><div><p className="index-tag">UNION BOOKING · PILOTE PRIVÉ</p><h2 className="mt-3 text-2xl font-extrabold uppercase">Préparez vos prestations.</h2><p className="mt-2 text-sm text-muted">Choisissez une prestation de votre métier et comparez vos créneaux. Aucune réservation publique.</p></div><Link to={bookingPath} className="inline-flex items-center gap-3 border border-ink px-5 py-3 text-xs font-semibold uppercase">Ouvrir Booking <ArrowRight size={14}/></Link></div></section>}
      <section id="methode" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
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
                {wedding?'Un mariage plus léger, un seul atelier.':'Une identité, un espace, une méthode commune.'}
              </p>
            </div>
          </div>

          <div className="mt-14 grid border-t border-line lg:grid-cols-3">
            {steps.map((step) => (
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
        <img src={wedding?"/images/gallery-4.jpg":universe.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="gridlines gridlines-light" />
        <div className="relative mx-auto max-w-[1500px]">
          <p className="index-tag mb-6 !text-white/50">[INVITATION]</p>
          <h2 className="max-w-[16ch] text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[5rem]">
            {profession?'Votre activité, votre espace.':wedding?'Votre site de mariage mérite mieux qu’un PDF.':'Votre '+universe.label.toLowerCase()+', votre espace.'}
          </h2>
          <p className="mt-8 max-w-xl text-[1rem] leading-relaxed text-white/70">
            {wedding?'Créez votre atelier privé et préparez votre mini-site. Le partage public sera ouvert après validation.':'Créez votre espace, personnalisez-le et retrouvez vos outils depuis votre compte UNION.'}
          </p>
          <Link
            to={destination}
            className="mt-10 inline-flex items-center gap-2.5 bg-white px-8 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/85"
          >
            Créer mon atelier <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="border-t border-line px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-[1500px]"><h2 className="text-2xl font-extrabold uppercase">{profession?"Explorer les univers associés":"Explorer les autres univers"}</h2>{profession&&<Link to="/metiers" className="mt-3 inline-block underline text-sm">Tous les métiers</Link>}<div className="mt-6 flex flex-wrap gap-2">
          {UNIVERSES.filter(u=>u.id!==universe.id).map(u=><Link key={u.id} to={universeLandingPath(u.id)} className="border border-line px-4 py-3 text-xs font-semibold uppercase hover:border-ink">{u.label}</Link>)}
        </div></div>
      </section>
      <footer className="border-t border-line px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-[1.4rem] font-extrabold uppercase tracking-[-0.03em]">Union</p>
            <p className="mt-2 text-[0.78rem] text-muted">
              {profession?profession.label+' · Modèle métier':wedding?'L’atelier de mariage — mini-site et organisation.':universe.signature}
            </p>
          </div>
          <div className="flex gap-8 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
            <Link to={destination} className="hover:text-ink">
              Connexion
            </Link>
            <a href="#outils" className="hover:text-ink">
              Outils
            </a>
            <Link to="/univers" className="hover:text-ink">Tous les univers</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

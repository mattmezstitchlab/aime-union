import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { UNIVERSES, universeStatusLabel } from '../lib/universes';
import MySpaces from '../components/MySpaces';
import { modelsFor } from '../../api/_universes.js';

const DESTINATIONS: Record<string, string> = {
  mariage: '/connexion?next=/studio',
  professionnel: '/connexion?next=/pro',
  portefeuille: '/connexion?next=/pro/espaces',
  artiste: '/connexion?next=/pro/espaces',
  association: '/connexion?next=/pro/espaces',
  culture: '/connexion?next=/pro/espaces',
  territoire: '/connexion?next=/pro/espaces',
  entreprise: '/connexion?next=/pro/espaces',
  tourisme: '/connexion?next=/pro/espaces',
  evenement: '/connexion?next=/pro/espaces',
  personnel: '/connexion?next=/pro/espaces',
  personnalise: '/connexion?next=/pro/espaces',
};

const ORDER = [
  'mariage',
  'professionnel',
  'portefeuille',
  'artiste',
  'association',
  'culture',
  'territoire',
  'entreprise',
  'tourisme',
  'evenement',
  'personnel',
  'personnalise',
];

export default function UniversalLanding() {
  const { data } = useSpaces();

  const universes = useMemo(
    () =>
      UNIVERSES.map((universe) => ({
        id: universe.id,
        label: universe.label,
        summary: universe.summary,
        signature: universe.signature,
        status: universe.status,
        cover: universe.cover,
        instruments: universe.instruments.length,
        sections: universe.sections.length,
      })),
    [],
  );

  const ordered = ORDER.map((id) => universes.find((universe) => universe.id === id)).filter(
    Boolean,
  ) as typeof universes;

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <Link to="/" className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">
            Union
          </Link>
          <nav className="hidden items-center gap-8 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted md:flex">
            <Link to="/mariage" className="transition-opacity hover:opacity-60">
              Mariage
            </Link>
            <Link to="/pro" className="transition-opacity hover:opacity-60">
              Professionnel
            </Link>
            {data && (
              <Link to="/espaces" className="transition-opacity hover:opacity-60">
                Mes espaces
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to={data ? '/espaces' : '/connexion?next=/espaces'}
              className="border border-ink bg-ink px-4 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#242422]"
            >
              {data ? 'Mes espaces' : 'Se connecter'}
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="gridlines gridlines-light" />
        <div className="relative mx-auto max-w-[1500px] px-5 pb-16 pt-24 sm:px-8 sm:pt-32">
          <p className="mb-6 text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-muted">
            Écosystème connecté
          </p>
          <h1 className="max-w-[13ch] text-[3rem] font-extrabold uppercase leading-[0.86] tracking-[-0.055em] sm:text-[7rem]">
            Tout commence par un lien.
          </h1>
          <p className="mt-8 max-w-2xl text-[1.02rem] leading-relaxed text-muted">
            Une identité. Plusieurs espaces. Plusieurs activités. Chaque univers est indépendant, chaque
            partage est choisi — et votre compte unique vous suit partout.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/connexion?next=/espaces"
              className="inline-flex items-center gap-2.5 bg-ink px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white transition-transform hover:-translate-y-0.5"
            >
              Commencer mon espace <ArrowRight size={14} />
            </Link>
            <Link
              to="/mariage"
              className="inline-flex items-center gap-2.5 border border-line px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
            >
              L’atelier mariage
            </Link>
            <Link
              to="/univers/personnalise?modele=modele-faire-part#modeles"
              className="inline-flex items-center gap-2.5 border border-line px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-transform hover:-translate-y-0.5"
            >
              {modelsFor('personnalise').length} modèles AIME ONE <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1500px]">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-[2.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[3.8rem]">
                Les univers
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="index-tag mb-3">[{String(ordered.length).padStart(2, '0')}]</p>
              <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
                Un univers est une configuration de l’atelier universel : instruments activés, sections,
                vocabulaire. Choisissez librement le premier, créez-en d’autres ensuite.
              </p>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ordered.map((universe) => {
              const destination = DESTINATIONS[universe.id] || '/espaces';
              const operational = universe.status === 'operational';
              return (
                <Link
                  key={universe.id}
                  to={`/univers/${universe.id}`}
                  className="group border border-line transition-colors hover:border-ink"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={universe.cover || '/images/universes/personnalise.jpg'}
                      alt=""
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      style={{ filter: 'grayscale(0.18) contrast(1.03)' }}
                    />
                    <span
                      className={`absolute left-4 top-4 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] ${
                        operational ? 'bg-ink text-white' : 'bg-white text-ink'
                      }`}
                    >
                      {universeStatusLabel(universe.status)}
                    </span>
                    <span className="absolute bottom-4 right-4 grid h-9 w-9 place-items-center bg-white opacity-0 transition-opacity group-hover:opacity-100">
                      <ArrowRight size={15} />
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[1.25rem] font-bold uppercase tracking-[-0.03em]">{universe.label}</h3>
                      <span className="index-tag">{String(universe.instruments).padStart(2, '0')}</span>
                    </div>
                    <p className="mt-3 text-[0.86rem] italic leading-relaxed text-muted">{universe.signature}</p>
                    <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">{universe.summary}</p>
                    <p className="mt-4 border-t border-line pt-3 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">
                      {universe.instruments} instruments · {universe.sections} sections
                    </p>
                    <p className="mt-3 flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] opacity-0 transition-opacity group-hover:opacity-100">
                      Explorer l’univers <ArrowRight size={12} />
                    </p>
                    <span className="sr-only">{destination}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {data && (
        <section className="border-t border-line px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1500px]">
            <MySpaces compact />
          </div>
        </section>
      )}

      <footer className="border-t border-line px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">Union</p>
          <div className="flex gap-6 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
            <Link to="/mariage" className="hover:text-ink">
              Mariage
            </Link>
            <Link to="/pro" className="hover:text-ink">
              Professionnel
            </Link>
            <Link to="/legal/confidentialite" className="hover:text-ink">
              Confidentialité
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import UniverseHeroCarousel from '../components/UniverseHeroCarousel';
import UniverseDevicePreview from '../components/UniverseDevicePreview';
import { useSpaces } from '../contexts/SpacesContext';
import { useAuth } from '../contexts/AuthContext';
import { UNIVERSES, universeLandingPath, universeExamplePath } from '../lib/universes';
import MySpaces from '../components/MySpaces';
import WorkshopOverview from '../components/WorkshopOverview';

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
  const { data,activeSpace } = useSpaces();
  const { user, loading } = useAuth();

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
      <a className="union-skip-link" href="#univers">Aller au contenu principal</a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 py-4 sm:flex-nowrap sm:gap-6 sm:px-8">
          <Link to="/" className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">
            Union
          </Link>
          <nav aria-label="Navigation principale" className="order-3 flex w-full flex-wrap items-center gap-4 sm:order-none sm:w-auto text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted">
            <a href="#atelier" className="transition-opacity hover:opacity-60">L’atelier</a>
            <a href="#univers" className="transition-opacity hover:opacity-60">Les univers</a>
            <Link to="/metiers" className="transition-opacity hover:opacity-60">Les métiers</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to={user ? '/espaces' : '/connexion?next=/espaces'}
              className="border border-ink bg-ink px-4 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#242422]"
            >
              {loading ? 'Mon compte' : user ? 'Mes espaces' : 'Se connecter'}
            </Link>
          </div>
        </div>
      </header>

      <UniverseHeroCarousel universes={ordered} />

      <section id="minisite" aria-labelledby="landing-minisite-heading" className="scroll-mt-6 bg-white px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1500px]">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="index-tag mb-3">[MINI-SITE] · MODÈLE RESPONSIVE</p>
              <h2 id="landing-minisite-heading" className="text-[2.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[3.6rem]">
                Un même site.<br />Deux formats.
              </h2>
            </div>
            <Link to={universeExamplePath('mariage')} className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">
              Découvrir le modèle de vitrine <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <UniverseDevicePreview examplePath={universeExamplePath('mariage')} title="Votre mini-site" />
        </div>
      </section>

      <WorkshopOverview space={user?activeSpace:null}/>

      <section id="univers" tabIndex={-1} className="scroll-mt-6 border-t border-line px-5 py-16 sm:px-8 sm:py-24">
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
              const operational = universe.status === 'operational';
              return (
                <Link
                  key={universe.id}
                  to={universeLandingPath(universe.id)}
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
                      {operational ? 'Atelier à découvrir' : 'En préparation'}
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
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {user && data && (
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
            <a href="#univers" className="hover:text-ink">Les univers</a>
            <Link to="/legal/confidentialite" className="hover:text-ink">
              Confidentialité
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

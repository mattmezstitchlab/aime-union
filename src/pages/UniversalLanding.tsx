import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import AimeUniverseDeck from '../components/AimeUniverseDeck';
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

      <AimeUniverseDeck cards={ordered}/>

      {user && data && (
        <section className="border-t border-line px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1500px]">
            <MySpaces compact />
          </div>
        </section>
      )}

      <footer className="border-t border-line px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">AIME®</p>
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

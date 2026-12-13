import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import { getUniverse, universeStatusLabel, UNIVERSES } from '../lib/universes';
import UniversalSite, { type UniversalBlock } from '../components/UniversalSite';
import DemoBanner from '../components/DemoBanner';
import { useSpaces } from '../contexts/SpacesContext';
import { Badge, Button, Card } from '../components/ui';
import OneModels from '../components/OneModels';
import { modelsFor } from '../../api/_universes.js';
import { isSupabaseConfigured } from '../lib/supabase';

export default function UniverseExplore() {
  const { id = '' } = useParams();
  const { error } = useSpaces();
  const universe = getUniverse(id);
  const demo = Boolean(error);
  const [params, setParams] = useSearchParams();
  const options = modelsFor(universe.id);
  const model = options.find((m) => m.id === params.get('modele'));
  const target = universe.id === 'personnalise' && model ? model.universes[0] : universe.id;
  const next = model ? `/espaces?univers=${target}&modele=${model.id}` : '/espaces';
  const createUrl = `/connexion?next=${encodeURIComponent(next)}`;
  useEffect(() => {
    if (location.hash === '#modeles' || model) document.getElementById('modeles')?.scrollIntoView({ behavior: 'instant' });
  }, [id, model]);

  const blocks = (model?.blocks || universe.blocks || []) as unknown as UniversalBlock[];
  const previewBlocks: UniversalBlock[] = blocks.length
    ? blocks
    : [{ type: 'hero', eyebrow: universe.label, title: universe.signature, subtitle: universe.summary }];

  return (
    <div className="min-h-screen bg-white">
      {demo && <DemoBanner />}

      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <Link to="/" className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">
            Union
          </Link>
          <nav className="hidden items-center gap-8 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted md:flex">
            <Link to="/" className="transition-opacity hover:opacity-60">
              Univers
            </Link>
            <Link to="/mariage" className="transition-opacity hover:opacity-60">
              Mariage
            </Link>
            <Link to="/pro" className="transition-opacity hover:opacity-60">
              Professionnel
            </Link>
          </nav>
          <Link
            to={createUrl}
            className="border border-ink bg-ink px-4 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#242422]"
          >
            Créer un espace
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-line">
        <img
          src={universe.cover}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ filter: 'grayscale(0.16) contrast(1.03)' }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,8,.82),rgba(8,8,8,.34))]" />
        <div className="gridlines gridlines-light" />
        <div className="relative mx-auto max-w-[1500px] px-5 py-16 text-white sm:px-8 sm:py-24">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-white px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-ink">
              {universeStatusLabel(universe.status)}
            </span>
            <span className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-white/75">
              {universe.instruments.length} instruments · {universe.sections.length} sections
            </span>
          </div>
          <h1 className="mt-6 max-w-[14ch] text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[4.6rem]">
            {universe.label}
          </h1>
          <p className="mt-5 max-w-xl text-[1rem] italic leading-relaxed text-white/85">{universe.signature}</p>
          <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-white/80">{universe.summary}</p>
          <Link
            to={createUrl}
            className="mt-9 inline-flex items-center gap-2.5 bg-white px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-transform hover:-translate-y-0.5"
          >
            Ouvrir cet univers <ArrowRight size={14} />
          </Link>
          <a href="#modeles" className="mt-3 inline-flex items-center gap-2 border border-white bg-black/35 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white sm:ml-3">
            Voir les modèles <ArrowRight size={14} />
          </a>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1500px]">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="index-tag mb-3">[ATELIER PRIVÉ]</p>
              <h2 className="text-[1.7rem] font-extrabold uppercase leading-[0.95] tracking-[-0.04em]">
                Ce que contient l’espace
              </h2>
              <ul className="mt-6 border-t border-line">
                {(universe.workshop || []).map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                    <span className="text-[0.88rem] font-medium">{entry.label}</span>
                    <span className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">
                      {entry.id}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="index-tag mb-3">[COLLECTIONS]</p>
                  <ul className="space-y-1.5">
                    {(universe.collections || []).map((collection) => (
                      <li key={collection} className="text-[0.84rem] text-muted">
                        · {collection}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="index-tag mb-3">[PARAMÈTRES]</p>
                  <ul className="space-y-1.5">
                    {(universe.parameters || []).map((parameter) => (
                      <li key={parameter} className="text-[0.84rem] text-muted">
                        · {parameter}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 border border-line p-5">
                <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
                  <Lock size={13} /> Permissions
                </p>
                <ul className="mt-3 space-y-2">
                  {Object.entries(universe.permissions || {}).map(([role, scopes]) => (
                    <li key={role} className="flex items-center justify-between gap-3 text-[0.84rem]">
                      <span className="font-medium">{role}</span>
                      <span className="flex flex-wrap justify-end gap-1.5">
                        {scopes.length === 0 ? (
                          <Badge tone="neutral">aucun accès</Badge>
                        ) : (
                          scopes.map((scope) => (
                            <Badge key={scope} tone="neutral">
                              {scope}
                            </Badge>
                          ))
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 flex items-start gap-2 text-[0.78rem] leading-relaxed text-muted">
                <Sparkles size={13} className="mt-0.5 shrink-0" />
                {universe.status === 'operational'
                  ? 'Univers validé : le moteur, les instruments et la vitrine publique sont opérationnels et testés.'
                  : 'Configuration livrée : le moteur et le modèle de vitrine sont prêts, les instruments propres à cet univers sont encore en cours de validation.'}
              </p>
            </div>

            <div id="modeles" className="min-w-0 scroll-mt-6 lg:col-span-7">
              <p className="index-tag mb-3">[APERÇU DE LA VITRINE]</p>
              <h2 className="text-[1.7rem] font-extrabold uppercase leading-[0.95] tracking-[-0.04em]">
                Modèles de vitrine
              </h2>
              <div className="mt-5 space-y-4">
                <OneModels universe={universe.id} value={model?.id || ''} preview={false}
                  onChange={(modele) => setParams(modele ? { modele } : {}, { replace: true })} />
                {model && (isSupabaseConfigured ? (
                  <Link className="inline-flex items-center gap-2 bg-ink px-4 py-3 text-xs font-semibold uppercase tracking-widest text-white" to={createUrl}>
                    Créer avec ce modèle <ArrowRight size={14} />
                  </Link>
                ) : (
                  <a className="inline-flex items-center gap-2 bg-ink px-4 py-3 text-xs font-semibold uppercase tracking-widest text-white"
                    download={`${model.id}.json`} href={`data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(model, null, 2))}`}>
                    Télécharger le modèle JSON <ArrowRight size={14} />
                  </a>
                ))}
              </div>
              <div className="mt-6 overflow-hidden border border-line [overflow-wrap:anywhere]">
                <UniversalSite
                  title={model?.brand || universe.label}
                  subtitle={universe.signature}
                  branding={{ accent: universe.accent }}
                  blocks={previewBlocks}
                  vocabulary={universe.vocabulary}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-[1500px]">
          <p className="index-tag mb-5">[AUTRES UNIVERS]</p>
          <div className="flex flex-wrap gap-2">
            {UNIVERSES.filter((item) => item.id !== universe.id).map((item) => (
              <Link
                key={item.id}
                to={`/univers/${item.id}`}
                className="border border-line px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink2 transition-colors hover:border-ink"
              >
                {item.label}
                {item.status !== 'operational' && (
                  <span className="ml-2 text-[0.58rem] text-muted">en préparation</span>
                )}
              </Link>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/">
              <Button variant="outline" size="sm">
                <Check size={13} /> Retour à l’accueil
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line px-5 py-10 text-center text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted">
        Union — tout commence par un lien.
      </footer>
    </div>
  );
}

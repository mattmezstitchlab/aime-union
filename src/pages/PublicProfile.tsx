import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiGet } from '../lib/api';
import { categoryLabel } from '../lib/pro';
import { ErrorState, Spinner } from '../components/ui';

interface PublicProfile {
  business_name: string;
  category: string;
  city: string | null;
  bio: string | null;
  services: { label: string; detail?: string }[];
  portfolio: { title: string; url?: string }[];
  website: string | null;
}

export default function PublicProfile() {
  const { slug = '' } = useParams();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await apiGet<PublicProfile>(`/api/provider?slug=${encodeURIComponent(slug)}`);
        if (active) setProfile(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Profil introuvable.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <Spinner label="Chargement…" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="grid min-h-screen place-items-center bg-white p-6">
        <div className="w-full max-w-md">
          <ErrorState message={error || 'Profil introuvable.'} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
          <span className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">Union Pro</span>
          <span className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted">
            {categoryLabel(profile.category)}
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 sm:py-24">
        <p className="index-tag mb-4">[PRESTATAIRE]</p>
        <h1 className="max-w-[16ch] text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.055em] sm:text-[5rem]">
          {profile.business_name}
        </h1>
        {profile.city && (
          <p className="mt-5 text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-muted">{profile.city}</p>
        )}
        {profile.bio && (
          <p className="mt-8 max-w-2xl text-[1rem] leading-relaxed text-muted">{profile.bio}</p>
        )}

        <div className="mt-14 border-t border-line">
          {profile.services.map((service, index) => (
            <div key={index} className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line py-5">
              <span className="text-[1.05rem] font-bold uppercase tracking-[-0.02em]">{service.label}</span>
              <span className="text-[0.88rem] text-muted">{service.detail}</span>
            </div>
          ))}
          {profile.services.length === 0 && (
            <p className="py-6 text-sm text-muted">Prestations à venir.</p>
          )}
        </div>

        {profile.portfolio.length > 0 && (
          <div className="mt-14">
            <p className="index-tag mb-4">[RÉFÉRENCES]</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {profile.portfolio.map((item, index) => (
                <li key={index} className="border border-line px-4 py-3">
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="text-[0.92rem] font-semibold underline underline-offset-4">
                      {item.title}
                    </a>
                  ) : (
                    <span className="text-[0.92rem] font-semibold">{item.title}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <footer className="border-t border-line px-5 py-10 text-center sm:px-8">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted">
          Union Pro — l’atelier des prestataires
        </p>
      </footer>
    </div>
  );
}

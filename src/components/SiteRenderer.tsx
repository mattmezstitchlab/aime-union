import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  BedDouble,
  Bus,
  Car,
  ChevronDown,
  Gift,
  Heart,
  Mail,
  MapPin,
  Phone,
  Shirt,
  Utensils,
} from 'lucide-react';
import type { Faq, ScheduleItem, Section, Wedding } from '../lib/types';
import { getTheme, themeVars } from '../lib/themes';
import { deriveSectionContent } from '../lib/universe';
import { countdownParts, formatDate, formatTime } from '../lib/format';
import PrivateMediaImage from './PrivateMediaImage';

interface SiteRendererProps {
  wedding: Wedding;
  sections: Section[];
  schedule?: ScheduleItem[];
  faqs?: Faq[];
  rsvpForm?: ReactNode;
  guestbookForm?: ReactNode;
  preview?: boolean;
  demo?: boolean;
}

const ICONS: Record<string, ReactNode> = {
  car: <Car size={16} strokeWidth={1.6} />,
  bus: <Bus size={16} strokeWidth={1.6} />,
  bed: <BedDouble size={16} strokeWidth={1.6} />,
  utensils: <Utensils size={16} strokeWidth={1.6} />,
  shirt: <Shirt size={16} strokeWidth={1.6} />,
  heart: <Heart size={16} strokeWidth={1.6} />,
};

const SECTION_LABELS: Record<string, string> = {
  intro: 'Mot d’accueil',
  story: 'Notre histoire',
  gallery: 'Galerie',
  schedule: 'Programme',
  practical: 'Informations',
  rsvp: 'Réponse',
  faq: 'Questions',
  registry: 'Liste de mariage',
  contact: 'Contact',
};

function scrollTo(key: string) {
  const el = document.getElementById(`section-${key}`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Crosshair({ className }: { className?: string }) {
  return <span className={`crosshair ${className || ''}`} />;
}

function SectionHead({
  index,
  eyebrow,
  title,
  align = 'left',
}: {
  index: string;
  eyebrow?: string;
  title: string;
  align?: 'left' | 'center';
}) {
  return (
    <div className={align === 'center' ? 'text-center' : ''}>
      <p
        className="mb-4 flex items-center gap-3 text-[0.64rem] font-semibold uppercase tracking-[0.2em]"
        style={{ color: 'var(--muted)' }}
      >
        <span className="index-tag">[{index}]</span>
        {eyebrow}
      </p>
      <h2 className="text-[2.1rem] leading-[0.92] sm:text-[3.1rem]">{title}</h2>
    </div>
  );
}

export default function SiteRenderer({
  wedding,
  sections,
  schedule = [],
  faqs = [],
  rsvpForm,
  guestbookForm,
  preview = false,
  demo = false,
}: SiteRendererProps) {
  const theme = getTheme(wedding.theme);
  const ordered = useMemo(
    () => [...sections].filter((s) => s.enabled).sort((a, b) => a.sort_order - b.sort_order),
    [sections],
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const derived = useMemo(() => {
    const map = new Map<string, Record<string, unknown>>();
    ordered.forEach((section) => {
      map.set(section.section_key, deriveSectionContent(wedding, section.section_key, section.content));
    });
    return map;
  }, [ordered, wedding]);

  const sectionContent = (key: string): Record<string, never> => {
    const found = ordered.find((s) => s.section_key === key);
    return (found?.content || {}) as Record<string, never>;
  };

  const navItems = ordered.filter((s) =>
    ['story', 'gallery', 'schedule', 'practical', 'rsvp', 'faq', 'registry', 'contact'].includes(s.section_key),
  );

  const hero = (derived.get('hero') || {}) as Record<string, never>;
  const heroImage = (hero.image as string) || wedding.hero_image || '';
  const overlay = Number(hero.overlay ?? 38);
  const indexOf = (key: string) => String(ordered.findIndex((s) => s.section_key === key) + 1).padStart(2, '0');

  return (
    <div
      style={{
        ...themeVars(theme, wedding.accent, wedding.display_font, wedding.body_font),
        background: 'var(--bg)',
        color: 'var(--ink)',
        fontFamily: 'var(--body)',
      }}
      className="min-h-full w-full"
    >
      {/* En-tête */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-xl"
        style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--bg) 90%, transparent)' }}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <button
            onClick={() => scrollTo('hero')}
            className="text-[0.92rem] font-extrabold uppercase tracking-[-0.02em]"
            style={{ color: 'var(--ink)' }}
          >
            {wedding.partner_a} <span style={{ color: 'var(--accent)' }}>&</span> {wedding.partner_b}
          </button>
          <nav className="hidden items-center gap-7 lg:flex">
            {navItems.slice(0, 6).map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.section_key)}
                className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] transition-opacity hover:opacity-50"
                style={{ color: 'var(--muted)' }}
              >
                {SECTION_LABELS[item.section_key] || item.label}
              </button>
            ))}
          </nav>
          <button
            onClick={() => scrollTo('rsvp')}
            className="rounded-none px-5 py-2.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-white"
            style={{ background: 'var(--accent)' }}
          >
            {demo?'Essayer le RSVP':'Confirmer'}
          </button>
        </div>
      </header>

      {ordered.map((section) => {
        const data = (derived.get(section.section_key) || {}) as Record<string, never>;
        const t = (key: string, fallback = '') => (data[key] as string) || fallback;

        switch (section.section_key) {
          case 'hero':
            return (
              <section
                key={section.id}
                id="section-hero"
                className="relative flex min-h-[82vh] items-end overflow-hidden"
                style={{ background: '#0a0a0a' }}
              >
                {heroImage && (
                  <PrivateMediaImage src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
                )}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(8,8,8,${overlay / 100}) 0%, rgba(8,8,8,${overlay / 180}) 40%, rgba(8,8,8,${
                      (overlay + 24) / 100
                    }) 100%)`,
                  }}
                />
                <div className="gridlines gridlines-light" />
                <div className="grain" />

                <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-12 pt-36 sm:px-8">
                  <p className="mb-6 text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-white/80">
                    {t('kicker')}
                  </p>
                  <h1
                    className="max-w-[13ch] text-[3rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] text-white sm:text-[6rem]"
                    style={{ textShadow: '0 6px 50px rgba(0,0,0,.28)' }}
                  >
                    {t('title', `${wedding.partner_a} & ${wedding.partner_b}`)}
                  </h1>
                  <p className="mt-7 max-w-xl text-[0.95rem] leading-relaxed text-white/85">{t('subtitle')}</p>

                  <div className="mt-9 flex flex-wrap items-center gap-3">
                    {t('cta') && (
                      <button
                        onClick={() => scrollTo(demo?'intro':'rsvp')}
                        className="inline-flex items-center gap-2.5 bg-white px-7 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/85"
                      >
                        {t('cta')} <ArrowRight size={14} />
                      </button>
                    )}
                    {t('secondary_cta') && (
                      <button
                        onClick={() => scrollTo('story')}
                        className="inline-flex items-center gap-2.5 border border-white/60 px-7 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white/10"
                      >
                        {t('secondary_cta')}
                      </button>
                    )}
                  </div>

                  <div
                    className="mt-14 grid grid-cols-2 border-t border-white/25 sm:grid-cols-4"
                    style={{ borderColor: 'rgba(255,255,255,.28)' }}
                  >
                    {[
                      { label: 'Date', value: formatDate(wedding.wedding_date) },
                      { label: 'Heure', value: formatTime(wedding.wedding_date) },
                      { label: 'Lieu', value: wedding.venue },
                      { label: 'Ville', value: wedding.city },
                    ].map((item) => (
                      <div key={item.label} className="border-r border-white/20 py-4 pr-4 last:border-r-0">
                        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-white/60">
                          {item.label}
                        </p>
                        <p className="mt-1.5 text-[0.82rem] font-medium uppercase tracking-[0.02em] text-white">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <Crosshair className="left-5 top-1/2 -translate-y-1/2 text-white/70" />
                <Crosshair className="right-5 top-1/2 -translate-y-1/2 text-white/70" />
              </section>
            );

          case 'intro':
            return (
              <section key={section.id} id="section-intro" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                      <SectionHead index={indexOf('intro')} eyebrow={t('eyebrow', 'Bienvenue')} title={t('title')} />
                    </div>
                    <div className="lg:col-span-6">
                      <p className="max-w-2xl text-[1.02rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {t('body')}
                      </p>
                      {t('signature') && (
                        <p className="mt-8 text-[0.72rem] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--ink)' }}>
                          {t('signature')}
                        </p>
                      )}
                      {t('image') && (
                        <PrivateMediaImage
                          src={t('image')}
                          alt=""
                          className="mt-10 aspect-[4/3] w-full object-cover"
                          style={{ filter: 'grayscale(0.15) contrast(1.03)' }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'countdown': {
            if (!wedding.wedding_date) {
              return (
                <section key={section.id} id="section-countdown" className="px-5 py-16 sm:px-8 sm:py-20">
                  <div className="mx-auto max-w-[1500px] border-t border-line pt-8 text-center">
                    <p className="index-tag mb-4">[{indexOf('countdown')}]</p>
                    <h2 className="text-[2.1rem] leading-[0.92] sm:text-[3.1rem]">
                      {t('title', 'Nous nous marions dans')}
                    </h2>
                    <p className="mt-5 text-[0.9rem]" style={{ color: 'var(--muted)' }}>
                      La date du mariage sera annoncée ici dès qu’elle sera confirmée.
                    </p>
                  </div>
                </section>
              );
            }
            const diff = new Date(wedding.wedding_date).getTime() - Date.now();
            const past = diff <= 0;
            const abs = Math.abs(diff);
            const units = [
              { value: Math.floor(abs / 86400000), label: 'Jours' },
              { value: Math.floor((abs % 86400000) / 3600000), label: 'Heures' },
              { value: Math.floor((abs % 3600000) / 60000), label: 'Minutes' },
              { value: Math.floor((abs % 60000) / 1000), label: 'Secondes' },
            ];
            return (
              <section key={section.id} id="section-countdown" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <SectionHead
                    index={indexOf('countdown')}
                    eyebrow="Le compte à rebours"
                    title={t('title', 'Nous nous marions dans')}
                    align="center"
                  />
                  <div className="mt-12 grid grid-cols-2 border-t border-line sm:grid-cols-4">
                    {units.map((unit) => (
                      <div
                        key={unit.label}
                        className="border-b border-r border-line px-4 py-8 text-center last:border-r-0 sm:py-10"
                      >
                        <p className="text-[2.6rem] font-extrabold leading-none tracking-[-0.05em] sm:text-[3.6rem]">
                          {String(unit.value).padStart(2, '0')}
                        </p>
                        <p className="mt-3 text-[0.6rem] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  {t('note') && (
                    <p className="mx-auto mt-8 max-w-xl text-center text-[0.9rem]" style={{ color: 'var(--muted)' }}>
                      {t('note')}
                    </p>
                  )}
                  {past && (
                    <p className="mt-6 text-center text-[0.7rem] font-semibold uppercase tracking-[0.2em]">
                      C’est fait — merci d’avoir été là.
                    </p>
                  )}
                </div>
              </section>
            );
          }

          case 'story':
            return (
              <section key={section.id} id="section-story" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <SectionHead index={indexOf('story')} eyebrow={t('eyebrow', 'Notre histoire')} title={t('title')} />
                    </div>
                    <div className="lg:col-span-7">
                      <p className="max-w-2xl text-[1.02rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {t('body')}
                      </p>
                      <div className="mt-10">
                        {((data.milestones as unknown as Milestone[]) || []).map((item, index) => (
                          <div
                            key={index}
                            className="grid grid-cols-[52px_1fr] gap-4 border-t border-line py-6 last:border-b"
                          >
                            <span className="index-tag pt-1">{`[${String(index + 1).padStart(2, '0')}]`}</span>
                            <div>
                              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
                                {item.date}
                              </p>
                              <h3 className="mt-2 text-[1.25rem]">{item.title}</h3>
                              <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                                {item.text}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'gallery': {
            const images = (data.images as unknown as GalleryImage[]) || [];
            return (
              <section key={section.id} id="section-gallery" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8">
                    <SectionHead index={indexOf('gallery')} eyebrow={t('eyebrow', 'Galerie')} title={t('title')} />
                    <p className="max-w-xs text-[0.82rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                      Quelques images choisies, le reste en album fine-art le soir du mariage.
                    </p>
                  </div>
                  <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {images.map((image, index) => (
                      <figure
                        key={index}
                        className="group"
                        style={{ marginTop: index % 3 === 1 ? '3rem' : index % 3 === 2 ? '1.5rem' : 0 }}
                      >
                        <div
                          className="overflow-hidden"
                          style={{ aspectRatio: index % 3 === 0 ? '3 / 4' : '4 / 3' }}
                        >
                          <PrivateMediaImage
                            src={image.url}
                            alt={image.caption || ''}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                            style={{ filter: 'grayscale(0.12) contrast(1.04)' }}
                          />
                        </div>
                        <figcaption className="mt-3 flex items-baseline justify-between gap-3 border-t border-line pt-2">
                          <span className="text-[0.82rem] font-medium">{image.caption || '—'}</span>
                          <span className="index-tag">{String(index + 1).padStart(2, '0')}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case 'schedule':
            return (
              <section key={section.id} id="section-schedule" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <SectionHead index={indexOf('schedule')} eyebrow={t('eyebrow', 'Le programme')} title={t('title')} />
                      {t('note') && (
                        <p className="mt-6 max-w-sm text-[0.88rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {t('note')}
                        </p>
                      )}
                    </div>
                    <div className="lg:col-span-7">
                      {schedule.map((item, index) => (
                        <div
                          key={item.id}
                          className="grid grid-cols-[92px_1fr] gap-5 border-t border-line py-6 last:border-b sm:grid-cols-[130px_1fr]"
                        >
                          <div>
                            <p className="text-[1.3rem] font-extrabold tracking-[-0.03em]">{item.start_time}</p>
                            {item.end_time && (
                              <p className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
                                → {item.end_time}
                              </p>
                            )}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-baseline gap-3">
                              <h3 className="text-[1.15rem]">{item.title}</h3>
                              {item.category && (
                                <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                                  {item.category}
                                </span>
                              )}
                              <span className="index-tag ml-auto">{String(index + 1).padStart(2, '0')}</span>
                            </div>
                            {item.description && (
                              <p className="mt-2 max-w-xl text-[0.9rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                                {item.description}
                              </p>
                            )}
                            {item.location && (
                              <p className="mt-2 flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                                <MapPin size={12} /> {item.location}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                      {schedule.length === 0 && (
                        <p className="border-t border-line py-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
                          Le programme est en cours de construction.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'practical': {
            const blocks = (data.blocks as unknown as PracticalBlock[]) || [];
            return (
              <section key={section.id} id="section-practical" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8">
                    <SectionHead
                      index={indexOf('practical')}
                      eyebrow={t('eyebrow', 'Informations pratiques')}
                      title={t('title')}
                    />
                  </div>
                  <div className="mt-10 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
                    {blocks.map((block, index) => (
                      <div
                        key={index}
                        className="border-b border-r border-line px-5 py-7 last:border-r-0"
                      >
                        <div className="flex items-center justify-between">
                          <span style={{ color: 'var(--ink)' }}>{ICONS[block.icon] || <Heart size={16} />}</span>
                          <span className="index-tag">{String(index + 1).padStart(2, '0')}</span>
                        </div>
                        <h3 className="mt-5 text-[1.05rem]">{block.title}</h3>
                        <p className="mt-2 text-[0.86rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {block.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case 'rsvp':
            return (
              <section
                key={section.id}
                id="section-rsvp"
                className="px-5 py-16 sm:px-8 sm:py-24"
                style={{ background: 'var(--accent-soft)' }}
              >
                <div className="mx-auto max-w-[1100px]">
                  <SectionHead index={indexOf('rsvp')} eyebrow={t('eyebrow', 'Réponse')} title={t('title')} />
                  {t('body') && (
                    <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {t('body')}
                    </p>
                  )}
                  <div className="mt-10 border border-line bg-white p-6 sm:p-10">
                    {rsvpForm || (
                      <p className="text-sm" style={{ color: 'var(--muted)' }}>
                        Aperçu du formulaire de réponse — il apparaîtra ici une fois publié.
                      </p>
                    )}
                  </div>
                  {t('note') && (
                    <p className="mt-5 text-center text-[0.76rem] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
                      {t('note')}
                    </p>
                  )}
                </div>
              </section>
            );

          case 'faq':
            return (
              <section key={section.id} id="section-faq" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <SectionHead index={indexOf('faq')} eyebrow={t('eyebrow', 'Questions')} title={t('title')} />
                    </div>
                    <div className="lg:col-span-7">
                      {faqs.map((faq, index) => (
                        <div key={faq.id} className="border-t border-line last:border-b">
                          <button
                            onClick={() => setOpenFaq(openFaq === index ? null : index)}
                            className="flex w-full items-center justify-between gap-6 py-5 text-left"
                          >
                            <span className="text-[1.02rem] font-semibold uppercase tracking-[-0.01em]">{faq.question}</span>
                            <ChevronDown
                              size={16}
                              className={`shrink-0 transition-transform ${openFaq === index ? 'rotate-180' : ''}`}
                              style={{ color: 'var(--muted)' }}
                            />
                          </button>
                          {openFaq === index && (
                            <p className="max-w-2xl pb-6 text-[0.92rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                              {faq.answer}
                            </p>
                          )}
                        </div>
                      ))}
                      {faqs.length === 0 && (
                        <p className="border-t border-line py-8 text-sm" style={{ color: 'var(--muted)' }}>
                          Aucune question publiée pour le moment.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'registry': {
            const items = (data.items as unknown as RegistryItem[]) || [];
            return (
              <section key={section.id} id="section-registry" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <SectionHead
                        index={indexOf('registry')}
                        eyebrow={t('eyebrow', 'Liste de mariage')}
                        title={t('title')}
                      />
                      {t('body') && (
                        <p className="mt-6 max-w-sm text-[0.92rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {t('body')}
                        </p>
                      )}
                    </div>
                    <div className="lg:col-span-7">
                      {items.map((item, index) => (
                        demo ? <div key={index} className="flex items-center gap-4 border-t border-line py-6 last:border-b"><Gift size={16}/><span>{item.label}</span><span className="ml-auto text-xs text-muted">Exemple</span></div> : <a
                          key={index}
                          href={item.url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-center justify-between gap-6 border-t border-line py-6 last:border-b"
                        >
                          <span className="flex items-center gap-4">
                            <Gift size={16} style={{ color: 'var(--muted)' }} />
                            <span className="text-[1rem] font-medium">{item.label}</span>
                          </span>
                          <span className="flex items-center gap-2 text-[0.64rem] font-semibold uppercase tracking-[0.16em] opacity-0 transition-opacity group-hover:opacity-100">
                            Ouvrir <ArrowRight size={13} />
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          case 'guestbook':
            return (
              <section key={section.id} id="section-guestbook" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1100px]">
                  <SectionHead index={indexOf('guestbook')} eyebrow={t('eyebrow', 'Livre d’or')} title={t('title')} />
                  {t('body') && (
                    <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {t('body')}
                    </p>
                  )}
                  <div className="mt-10">{guestbookForm}</div>
                </div>
              </section>
            );

          case 'contact':
            return (
              <section key={section.id} id="section-contact" className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <div className="border-t border-line pt-8">
                    <SectionHead index={indexOf('contact')} eyebrow={t('eyebrow', 'Contact')} title={t('title')} />
                    {t('body') && (
                      <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {t('body')}
                      </p>
                    )}
                    <div className="mt-10 grid gap-px border-t border-line sm:grid-cols-3">
                      {[
                        { icon: <Mail size={15} />, label: 'E-mail', value: t('email'), href: `mailto:${t('email')}` },
                        { icon: <Phone size={15} />, label: 'Téléphone', value: t('phone') },
                        { icon: <MapPin size={15} />, label: 'Adresse', value: t('address') },
                      ].map((item) => (
                        <div key={item.label} className="border-b border-r border-line px-5 py-6 last:border-r-0">
                          <p className="flex items-center gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
                            {item.icon} {item.label}
                          </p>
                          {item.href && !demo ? (
                            <a href={item.href} className="mt-3 block text-[0.95rem] font-medium hover:underline">
                              {item.value}
                            </a>
                          ) : (
                            <p className="mt-3 text-[0.95rem] font-medium">{item.value}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );

          default:
            return null;
        }
      })}

      <footer className="px-5 py-14 text-white sm:px-8" style={{ background: '#0a0a0a' }}>
        <div className="mx-auto max-w-[1500px]">
          <p className="text-[2.6rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[4.6rem]">
            {wedding.partner_a} <span className="text-white/40">&</span> {wedding.partner_b}
          </p>
          <div className="mt-10 grid grid-cols-2 gap-y-6 border-t border-white/20 pt-8 sm:grid-cols-4">
            {[
              { label: 'Date', value: formatDate(wedding.wedding_date) },
              { label: 'Lieu', value: wedding.venue },
              { label: 'Ville', value: wedding.city },
              { label: 'Site', value: 'Union' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-white/50">{item.label}</p>
                <p className="mt-1.5 text-[0.85rem] font-medium uppercase">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
          {demo && <div className="mx-auto mt-8 flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6 text-xs text-white/70"><span>Exemple fictif conçu avec UNION · aucun envoi ni paiement.</span><a className="underline" href="/mariage">Retour à l’atelier mariage</a><a className="underline" href="/studio">Créer mon mariage</a></div>}
      </footer>

      {preview && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 -translate-x-1/2 border border-ink bg-white px-4 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em]">
          Aperçu du mini-site
        </div>
      )}
    </div>
  );
}

interface Milestone {
  date: string;
  title: string;
  text: string;
}

interface GalleryImage {
  url: string;
  caption?: string;
}

interface PracticalBlock {
  icon: string;
  title: string;
  text: string;
}

interface RegistryItem {
  label: string;
  url?: string;
}

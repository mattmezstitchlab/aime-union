import { ArrowRight, Mail, MapPin, Check } from 'lucide-react';
import {useState,type ReactNode} from 'react';
import PrivateMediaImage from './PrivateMediaImage';
import {TimeRow} from './TimeRow';
import IdentityCard from './IdentityCard';
import type {VitrineProfile} from '../lib/vitrineProfiles';
import type {CausalBindings,CausalContext} from '../lib/causalTypes';
import {resolveHero} from '../../api/_causality.js';

export interface UniversalBlock {
  type: 'hero' | 'intro' | 'gallery' | 'text' | 'list' | 'agenda' | 'contact' | 'video' | 'faq';
  layout?: 'editorial' | 'cards' | 'timeline';
  profile?: VitrineProfile;
  bindings?: CausalBindings;
  eyebrow?: string;
  title?: string;
  body?: string;
  subtitle?: string;
  image?: string;
  cta?: string;
  items?: { title: string; meta?: string; body?: string; image?: string }[];
  email?: string;
  address?: string;
  url?: string;
}

interface Props {
  afterContent?: ReactNode;
  privateMedia?: boolean;
  causalContext?: CausalContext;
  demo?: boolean;
  editing?: { selected: number | null; onSelect: (index: number) => void };
  title: string;
  subtitle?: string;
  identity?: { display_name?: string; headline?: string; bio?: string; city?: string } | null;
  organization?: { name?: string; bio?: string; city?: string } | null;
  branding?: { accent?: string; font?: string };
  blocks: UniversalBlock[];
  vocabulary?: Record<string, string>;
  publications?: { id: number; title: string; summary: string; slug: string; content?: { blocks?: UniversalBlock[] } }[];
}

const SectionHead = ({
  index,
  title,
  font,
}: {
  index: string;
  title: string;
  font?: string;
}) => (
  <div className="border-t border-line pt-5">
    <p className="index-tag mb-3">[{index}]</p>
    <h2
      className="text-[1.9rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em] sm:text-[2.8rem]"
      style={font ? { fontFamily: font } : undefined}
    >
      {title}
    </h2>
  </div>
);

/**
 * Rendu générique des mini-sites universels.
 * Les blocs sont pilotés par le contenu : aucun vocabulaire de mariage n’est
 * imposé aux autres univers.
 */
export default function UniversalSite({
  title,
  subtitle,
  identity,
  organization,
  branding,
  blocks,
  vocabulary,
  publications = [],
  privateMedia = false,
  demo = false,
  editing,
  causalContext,
  afterContent,
}: Props) {
  const Image = privateMedia ? PrivateMediaImage : 'img';
  const accent = branding?.accent || '#0a0a0a';
  const [choice,setChoice]=useState('');
  const [simulated,setSimulated]=useState(false);
  const [stage,setStage]=useState('');
  const firstIntro=blocks.findIndex(b=>b.type==='intro');
  const exampleCounts=demo?(['list','gallery','agenda'] as const).flatMap(type=>{const b=blocks.find(x=>x.type===type);return b?.items?.length?[{label:b.title||type,value:b.items.length}]:[]}):[];

  return (
    <div
      className={'min-h-screen bg-white'+(demo?' union-editorial':'')}
      style={branding?.font ? { ['--display' as string]: branding.font } : undefined}
    >
      <header className="border-b border-line" style={branding?.font ? { fontFamily: 'var(--display)' } : undefined}>
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <span className="text-[0.95rem] font-extrabold uppercase tracking-[-0.03em]">{title}</span>
          <nav className="hidden items-center gap-7 md:flex">
            {demo && blocks.filter((b,i)=>['intro','list','gallery','agenda'].includes(b.type)&&blocks.findIndex(x=>x.type===b.type)===i).map(b=><a key={b.type} href={'#demo-'+b.type} className="text-[0.66rem] font-semibold uppercase tracking-wide text-muted hover:text-ink">{({intro:'Présentation',list:'Découvrir',gallery:'Galerie',agenda:'Programme'} as Record<string,string>)[b.type]}</a>)}
            {publications.slice(0, 5).map((publication) => (
              <a
                key={publication.id}
                href={`#${publication.slug}`}
                className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted transition-opacity hover:opacity-60"
              >
                {publication.title}
              </a>
            ))}
          </nav>
          <a
            href="#contact"
            className="border px-4 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white"
            style={{ background: accent }}
          >
            {demo?'Simuler une demande':'Contacter'}
          </a>
        </div>
      </header>

      {blocks.map((rawBlock, index) => {
        const block = resolveHero(rawBlock,causalContext||{workspaceTitle:title,audience:'public'}) as UniversalBlock;
        const renderBlock = () => {
        const key = String(index + 1).padStart(2, '0');
        switch (block.type) {
          case 'hero':
            return (
              <section key={index} className="relative flex min-h-[62vh] items-end overflow-hidden bg-night">
                {block.image && <Image src={block.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                {demo && <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"/>}
                <div className="gridlines gridlines-light" />
                <div className="grain" />
                <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-12 pt-32 text-white sm:px-8">
                  {block.eyebrow && (
                    <p className="mb-5 text-[0.66rem] font-semibold uppercase tracking-[0.28em] text-white/80">
                      {block.eyebrow}
                    </p>
                  )}
                  <h1 className="max-w-[16ch] text-[2.6rem] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[5rem]">
                    {block.title}
                  </h1>
                  {block.subtitle && (
                    <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-white/85">{block.subtitle}</p>
                  )}
                  {block.cta && (
                    <a
                      href={demo?'#demo-list':'#contact'}
                      className="mt-8 inline-flex items-center gap-2 bg-white px-6 py-3.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink"
                    >
                      {block.cta} <ArrowRight size={14} />
                    </a>
                  )}
                  {block.profile?.name?.trim()&&<div className="mt-8"><IdentityCard key={block.profile.photo||block.profile.name} profile={block.profile} privateMedia={privateMedia}/></div>}
                </div>
              </section>
            );

          case 'intro':
            if(demo&&block.layout==='editorial')return <section className="union-editorial-section">
              <div className="union-editorial-frame">
                <div className="union-editorial-rule"><p className="index-tag">[{key}] {block.eyebrow||'Présentation'}</p><p className="union-editorial-kicker">{title}</p></div>
                {index===firstIntro?<><h2 className="union-editorial-manifesto">{block.title}</h2><p className="union-editorial-lead">{block.body}</p>
                  {exampleCounts.length>0&&<div className="union-editorial-metrics">{exampleCounts.map(m=><div key={m.label}><p className="union-editorial-number">{String(m.value).padStart(2,'0')}</p><p className="union-editorial-copy">{m.label}</p></div>)}</div>}
                </>:<div className="union-editorial-grid">
                  <div className="union-editorial-story"><h2 className="union-editorial-heading">{block.title}</h2><p className="union-editorial-copy">{block.body}</p></div>
                  {block.image&&<figure className="union-editorial-story-image"><Image src={block.image} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy"/><figcaption className="union-editorial-caption">Image d’illustration · {block.eyebrow||'Notre démarche'}</figcaption></figure>}
                </div>}
              </div></section>;
            return (
              <section key={index} className={demo?'px-5 py-12 sm:px-8 sm:py-16':'px-5 py-16 sm:px-8 sm:py-24'}>
                <div className="mx-auto grid max-w-[1500px] gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <SectionHead index={key} title={block.title || ''} font={branding?.font} />
                  </div>
                  <div className="lg:col-span-6">
                    <p className="max-w-2xl whitespace-pre-line text-[1.02rem] leading-relaxed text-muted">{block.body}</p>
                    {block.image && (
                      <Image src={block.image} alt="" className="mt-10 aspect-[4/3] w-full object-cover" />
                    )}
                  </div>
                </div>
              </section>
            );

          case 'gallery':
            return (
              <section key={index} className="px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-[1500px]">
                  <SectionHead index={key} title={block.title || ''} font={branding?.font} />
                  <div className={demo?'union-editorial-gallery':'mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'}>
                    {(block.items || []).map((item, itemIndex) => (
                      <figure key={itemIndex}>
                        <div className="aspect-[4/3] overflow-hidden">
                          {demo&&!item.image&&<div className="flex h-full flex-col justify-between p-6 text-white" style={{background:itemIndex%2?'#222b35':'#665b4f'}}><span className="text-xs uppercase tracking-widest">Collection · 0{itemIndex+1}</span><span className="text-3xl font-extrabold uppercase leading-none tracking-tight">{item.title}</span><span className="text-xs opacity-70">Composition éditoriale</span></div>}
                          {item.image && (
                            <Image
                              src={item.image}
                              alt=""
                              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                            />
                          )}
                        </div>
                        <figcaption className={demo?'union-editorial-gallery-caption':'mt-3 border-t border-line pt-2 text-[0.84rem] font-medium'}>
                          {item.title}
                          {demo&&item.body&&<p className="union-editorial-copy mt-2 font-normal">{item.body}</p>}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </section>
            );

          case 'text':
            return (
              <section key={index} className="px-5 py-14 sm:px-8 sm:py-20">
                <div className="mx-auto max-w-[900px]">
                  <SectionHead index={key} title={block.title || ''} font={branding?.font} />
                  <p className="mt-6 text-[1rem] leading-relaxed text-muted">{block.body}</p>
                </div>
              </section>
            );

          case 'list':
            if(demo&&block.layout==='editorial')return <section className="union-editorial-section">
              <div className="union-editorial-frame"><SectionHead index={key} title={block.title||''} font={branding?.font}/>
              {block.body&&<p className="union-editorial-copy mt-5 max-w-3xl">{block.body}</p>}
              <div className="union-editorial-service-list">{(block.items||[]).map((item,i)=><article key={i} className={'union-editorial-service'+(item.image?' union-editorial-service-illustrated':'')}>
                <span className="union-editorial-service-number">{String(i+1).padStart(2,'0')}</span>
                <div className="union-editorial-service-content"><h3>{item.title}</h3>{item.meta&&<p className="union-editorial-kicker mt-2">{item.meta}</p>}
                  {item.body&&<p className="union-editorial-copy mt-4">{item.body}</p>}
                  {(blocks.find(b=>b.type==='contact')?.items||[]).some(x=>x.title===item.title)&&<a href="#contact" className="union-editorial-link mt-5" onClick={()=>{setChoice(item.title);setSimulated(false)}}>Choisir pour l’essai <ArrowRight size={14}/></a>}
                </div>{item.image&&<figure className="union-editorial-service-image"><Image src={item.image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover"/><figcaption className="union-editorial-caption">Image d’illustration</figcaption></figure>}
              </article>)}</div></div></section>;
            return (
              <section key={index} className="px-5 py-14 sm:px-8 sm:py-20">
                <div className="mx-auto max-w-[1500px]">
                  <SectionHead index={key} title={block.title || ''} font={branding?.font} />
                  {demo&&block.body&&<p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted">{block.body}</p>}
                  {demo?<div className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
                    {(block.items||[]).map((item,i)=><article key={i} className="flex flex-col bg-white p-6 sm:p-8">
                      {item.image&&<Image src={item.image} alt="" className="mb-5 aspect-[16/10] w-full object-cover"/>}
                      <p className="index-tag">0{i+1} · {item.meta}</p><h3 className="mt-5 text-2xl font-extrabold tracking-tight">{item.title}</h3>
                      <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{item.body}</p>
                      {(blocks.find(b=>b.type==='contact')?.items||[]).some(x=>x.title===item.title)&&<a href="#contact" className="mt-8 flex items-center justify-between border-t border-line pt-4 text-xs font-bold uppercase" onClick={()=>{setChoice(item.title);setSimulated(false)}}>Choisir pour l’essai <ArrowRight size={14}/></a>}
                    </article>)}
                  </div>:<ul className="mt-8">
                    {(block.items || []).map((item, itemIndex) => (
                      <li
                        key={itemIndex}
                        className="grid gap-3 border-b border-line py-5 md:grid-cols-[1fr_220px]"
                      >
                        <div>
                          <p className="text-[1.05rem] font-semibold">{item.title}</p>
                          {item.body && <p className="mt-1.5 text-[0.9rem] text-muted">{item.body}</p>}
                        </div>
                        {item.meta && (
                          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-muted md:text-right">
                            {item.meta}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>}
                </div>
              </section>
            );

          case 'agenda':
            return (
              <section key={index} className="px-5 py-14 sm:px-8 sm:py-20">
                <div className="mx-auto max-w-[1500px]">
                  <SectionHead index={key} title={block.title || ''} font={branding?.font} />
                  <div className="union-time-list mt-8">
                    {(block.items || []).map((item, itemIndex) => <TimeRow key={itemIndex} time={item.meta} title={item.title} description={item.body}/>)}
                    {!block.items?.length&&<p className="py-6 text-sm text-muted">Le programme sera renseigné prochainement.</p>}
                  </div>
                </div>
              </section>
            );

          case 'faq':
            return <section key={index} className="bg-sand px-5 py-12 sm:px-8 sm:py-16"><div className="mx-auto grid max-w-[1500px] gap-8 lg:grid-cols-12"><div className="lg:col-span-5"><SectionHead index={key} title={block.title||'Questions'} font={branding?.font}/>{block.body&&<p className="mt-4 text-sm text-muted">{block.body}</p>}</div><div className="lg:col-span-7">{(block.items||[]).map((item,i)=><details key={i} className="border-t border-line py-5 last:border-b"><summary className="cursor-pointer font-semibold">{item.title}</summary><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{item.body}</p></details>)}</div></div></section>;

          case 'video': {
            const url = block.url || '';
            const embed = /youtube\.com|youtu\.be|vimeo\.com/.test(url);
            return (
              <section key={index} className="px-5 py-14 sm:px-8 sm:py-20">
                <div className="mx-auto max-w-[1500px]">
                  <SectionHead index={key} title={block.title || 'Vidéo'} font={branding?.font} />
                  {embed ? (
                    <div className="mt-8 aspect-video w-full overflow-hidden bg-night">
                      <iframe
                        src={url}
                        title={block.title || 'Vidéo'}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  ) : url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-6 inline-block border border-line px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-ink"
                    >
                      Voir la vidéo
                    </a>
                  ) : null}
                  {block.body && <p className="mt-5 max-w-2xl text-[0.95rem] text-muted">{block.body}</p>}
                </div>
              </section>
            );
          }

          case 'contact':
          default:
            return (
              <section key={index} id="contact" className="px-5 py-14 sm:px-8 sm:py-20">
                <div className="mx-auto max-w-[1500px]">
                  <SectionHead index={key} title={block.title || 'Contact'} font={branding?.font} />
                  {demo?<div className="union-editorial-contact">
                    <div className="union-editorial-contact-note">
                      {block.image&&<Image src={block.image} alt="" className="mb-6 aspect-[4/3] w-full object-cover" loading="lazy"/>}
                      <p className="union-editorial-copy">{block.body}</p>
                      <p className="union-editorial-caption mt-5">Exemple interactif · aucune information personnelle demandée.</p>
                    </div>
                    <form className="union-editorial-form" onSubmit={event=>{event.preventDefault();if(choice)setSimulated(true);}}>
                      <label htmlFor="demo-choice">Votre intention</label>
                      <select id="demo-choice" required value={choice} onChange={event=>{setChoice(event.target.value);setSimulated(false)}}><option value="">Sélectionnez une proposition</option>{(block.items||[]).map(i=><option key={i.title}>{i.title}</option>)}</select>
                      <label htmlFor="demo-stage">Votre projet en est à</label>
                      <select id="demo-stage" value={stage} onChange={event=>{setStage(event.target.value);setSimulated(false)}}><option value="">Choisir une étape (facultatif)</option><option>Je découvre</option><option>Je prépare mon projet</option><option>Je souhaite avancer</option></select>
                      <button type="submit" disabled={!choice} className="union-editorial-submit" style={{background:accent}}>Simuler la demande <ArrowRight size={16}/></button>
                      {simulated&&<p role="status" className="flex items-start gap-2 text-sm"><Check size={16} className="shrink-0"/> Simulation : {choice}{stage?' · '+stage:''}. Aucun envoi ni enregistrement.</p>}
                    </form>
                  </div>:<div className="mt-8 grid gap-px border-t border-line sm:grid-cols-2">
                    <div className="border-b border-r border-line px-5 py-6">
                      <p className="flex items-center gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-muted">
                        <Mail size={14} /> E-mail
                      </p>
                      <p className="mt-2 text-[0.95rem] font-medium">{block.email || identity?.display_name || ''}</p>
                    </div>
                    <div className="border-b border-line px-5 py-6">
                      <p className="flex items-center gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-muted">
                        <MapPin size={14} /> Lieu
                      </p>
                      <p className="mt-2 text-[0.95rem] font-medium">
                        {block.address || organization?.city || identity?.city || ''}
                      </p>
                    </div>
                  </div>}
                </div>
              </section>
            );
        }
        };
        if (demo) return <div key={index} id={block.type==='contact'?undefined:'demo-'+block.type+(blocks.findIndex(b=>b.type===block.type)===index?'':'-'+index)} className="scroll-mt-6">{renderBlock()}</div>;
        if (!editing) return renderBlock();
        return (
          <div key={index} className={`relative border-2 ${editing.selected === index ? 'border-blue-600' : 'border-transparent hover:border-blue-300'}`}>
            <div className="relative">
              <div inert>{renderBlock()}</div>
              <button type="button" aria-label={`Modifier la section ${index + 1} : ${block.title || block.type}`}
                aria-pressed={editing.selected === index}
                onClick={() => editing.onSelect(index)}
                className="absolute inset-0 z-[5] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
                <span className="absolute right-2 top-2 border border-blue-600 bg-white px-2 py-1 text-xs font-semibold text-blue-700">
                  {editing.selected === index ? 'Sélectionné' : 'Modifier'}
                </span>
              </button>
            </div>
          </div>
        );
      })}

      {afterContent}
      <footer className="bg-ink px-5 py-12 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[1.6rem] font-extrabold uppercase tracking-[-0.04em]">{title}</p>
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-white/60">
            {vocabulary?.workspace || 'Espace'} · UNION
          </p>
        </div>
      </footer>
    </div>
  );
}

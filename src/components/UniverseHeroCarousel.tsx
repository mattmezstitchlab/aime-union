import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {useAuth} from '../contexts/AuthContext';
import {readHeroPreference} from '../lib/heroPreference';
import {PulseScale} from './PulseScale';
import {PROFESSIONS} from '../lib/professionRegistry';
import { universeHeroImage, universeLandingPath, type Universe } from '../lib/universes';

type HeroUniverse=Pick<Universe,'id'|'label'|'cover'|'signature'>;

const format=(n:number)=>String(n).padStart(2,'0');

/** One carousel, driven by the existing universe catalogue. No private data. */
export default function UniverseHeroCarousel({universes}:{universes:HeroUniverse[]}) {
  const {user}=useAuth();
  const preference=user?readHeroPreference(user.id):null;
  const preferredProfession=PROFESSIONS.findIndex(p=>p.id===preference?.profession);
  const preferredUniverse=universes.findIndex(u=>u.id===preference?.universe);
  const [index,setIndex]=useState(()=>preferredProfession>=0?preferredProfession:Math.max(0,preferredUniverse));
  const [mode,setMode]=useState<'universes'|'professions'>(()=>preferredProfession>=0?'professions':'universes');
  const professions=PROFESSIONS;
  const slides=mode==='universes'?universes.map(u=>({...u,path:universeLandingPath(u.id)})):professions.map(p=>({id:p.id,label:p.label,signature:p.family,cover:universes.find(u=>u.id===p.universe)?.cover||universes[0]?.cover||'',path:'/metiers/'+p.id}));
  const reduceMotion=useReducedMotion();

  const count=slides.length;
  const current=slides[index%Math.max(1,count)];

  // Preload only the next image; do not download all twelve at once.
  useEffect(()=>{
    if(mode!=='universes'||count<2)return;
    const image=new window.Image();
    image.src=universeHeroImage(universes[(index+1)%count]);
  },[universes,index,count,mode]);
  function select(next:number){
    if(count)setIndex((next+count)%count);
  }
  if(!current)return null;
  return <section aria-label="Découvrir les univers AIME®" aria-roledescription="carrousel"
    className="relative isolate flex min-h-[min(780px,86svh)] flex-col justify-end overflow-hidden bg-ink text-white"
    onKeyDown={e=>{if(!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLSelectElement)&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1));}}}>
    <div className="absolute inset-0 -z-10" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.img key={current.id} src={mode==='universes'?universeHeroImage(current):current.cover} alt="" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
          transition={{duration:reduceMotion?0:0.65}} className="absolute inset-0 h-full w-full object-cover" fetchPriority={index===0?'high':'auto'}/>
      </AnimatePresence>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.79)_0%,rgba(0,0,0,.52)_47%,rgba(0,0,0,.10)_100%)]"/>
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.68),transparent_44%)]"/>
      <div className="gridlines gridlines-light"/>
    </div>
    <div className="mx-auto w-full max-w-[1500px] px-5 pb-8 pt-28 sm:px-8 sm:pt-32 lg:pb-10">
      <p className="mb-6 text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-white/85">Écosystème connecté · 12 univers</p>
      <h1 className="max-w-[13ch] text-[clamp(2.8rem,8vw,7rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.055em]">Tout commence par un lien.</h1>
      <p className="mt-7 max-w-xl text-[1rem] leading-relaxed text-white/90">Une identité. Plusieurs espaces. Plusieurs activités. Chaque univers est indépendant, chaque partage est choisi — et votre compte unique vous suit partout.</p>
      <Link to="/espaces" className="mt-8 inline-flex items-center gap-3 bg-white px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/85">
        Commencer mon espace 
      </Link>
      <div className="mt-10 border-t border-white/35 pt-6 sm:mt-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div aria-live="polite" aria-atomic="true" role="group" aria-roledescription="diapositive" aria-label={format(index+1)+' sur '+format(count)}>
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/80">{mode==='universes'?'Univers':'Métier'} {format(index+1)} / {format(count)}</p>
            <Link to={current.path} className="mt-2 inline-flex items-center gap-3 text-2xl font-extrabold uppercase tracking-tight hover:underline sm:text-4xl">{current.label}</Link>
            <p className="mt-1 text-sm text-white/90">{current.signature}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-white/50 p-1" role="group" aria-label="Échelle PULSE">
          {(['universes','professions'] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>{setIndex(m==='universes'?Math.max(0,preferredUniverse):Math.max(0,preferredProfession));setMode(m)}} className={'min-h-11 rounded-full px-4 text-xs font-bold '+(mode===m?'bg-white text-ink':'text-white')}>{m==='universes'?'Univers':'Métiers'}</button>)}</div>
          <span className="ml-auto text-xs font-semibold tracking-widest">PULSE · SPACE</span>
        </div>
        <div className="mt-3"><PulseScale bare labels={slides.map(u=>u.label)} index={index} onChange={select} label={mode==='universes'?'Choisir un univers':'Choisir un métier'}/></div>
        {mode==='universes'&&<div className="mt-2 grid grid-cols-6 gap-1 sm:grid-cols-12" role="group" aria-label="Choisir un univers">{universes.map((u,i)=><button type="button" key={u.id} onClick={()=>select(i)} aria-label={'Afficher '+u.label} aria-current={i===index?'true':undefined} className="min-h-11 text-xs focus-visible:outline focus-visible:outline-white">{format(i+1)}<span className="sr-only"> {u.label}</span></button>)}</div>}
      </div>
    </div>
  </section>;
}

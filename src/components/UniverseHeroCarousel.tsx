import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {useAuth} from '../contexts/AuthContext';
import {readHeroPreference} from '../lib/heroPreference';
import {useHeroMode,setHeroMode} from '../lib/heroMode';
import {UNIVERSE_BENEFITS,PROFESSION_BENEFITS} from '../lib/heroCopy';
import PulseZoom from './PulseZoom';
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
  const [zoom,setZoom]=useState(false);
  const [index,setIndex]=useState(()=>preferredProfession>=0?preferredProfession:Math.max(0,preferredUniverse));
  const sharedMode=useHeroMode();
  const initialMode=preferredProfession>=0?'professions':'universes';
  const mode=sharedMode??initialMode;
  useEffect(()=>{if(sharedMode===null)setHeroMode(initialMode)},[sharedMode,initialMode]);
  useEffect(()=>{setIndex(mode==='universes'?Math.max(0,preferredUniverse):Math.max(0,preferredProfession))},[mode,preferredUniverse,preferredProfession]);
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
  const zoomUniverse=mode==='universes'?current.id:professions.find(p=>p.id===current.id)?.universe||'';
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
    <div className="aime-grid-frame aime-grid-layout pb-8 pt-28 sm:pt-32 lg:pb-10">
      <div className="aime-grid-span-all" aria-live="polite" aria-atomic="true" role="group" aria-roledescription="diapositive" aria-label={format(index%Math.max(1,count)+1)+' sur '+format(count)}>
      <h1 className="max-w-full break-words text-[clamp(2rem,7vw,7rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.055em]"><Link to={current.path} className="hover:underline focus-visible:outline focus-visible:outline-2">{current.label}</Link></h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/95 sm:text-2xl">{(mode==='universes'?UNIVERSE_BENEFITS:PROFESSION_BENEFITS)[current.id]||'Présentez votre activité et organisez vos projets.'}</p>
      <Link to={current.path} className="mt-8 inline-flex items-center gap-3 bg-white px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white/85">Découvrir</Link>
      </div><div className="aime-grid-span-all mt-10 sm:mt-14">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/80">{mode==='universes'?'Univers':'Métier'} {format(index%Math.max(1,count)+1)} / {format(count)}</p>
        <div className="mt-3"><PulseScale bare minimal precision={mode==='professions'} labels={slides.map(u=>u.label)} index={index%Math.max(1,count)} onChange={select} label={mode==='universes'?'Choisir un univers':'Choisir un métier'}/></div><button type="button" aria-expanded={zoom} onClick={()=>setZoom(v=>!v)} className="min-h-11 border border-white/40 px-3 text-xs font-bold">{zoom?'− Réduire':'＋ Explorer les instruments'}</button>{zoom&&<PulseZoom key={mode+':'+current.id} universe={zoomUniverse} profession={mode==='professions'?current.id:undefined} onClose={()=>setZoom(false)}/>}
      </div>
    </div>
  </section>;
}

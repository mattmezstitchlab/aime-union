import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import {PROFESSIONS} from '../lib/professionRegistry';
import { universeHeroImage, universeLandingPath, type Universe } from '../lib/universes';

type HeroUniverse=Pick<Universe,'id'|'label'|'cover'|'signature'>;
const SLIDE_DURATION=7000;
const format=(n:number)=>String(n).padStart(2,'0');

/** One carousel, driven by the existing universe catalogue. No private data. */
export default function UniverseHeroCarousel({universes}:{universes:HeroUniverse[]}) {
  const [index,setIndex]=useState(0);
  const [mode,setMode]=useState<'universes'|'professions'>('universes');
  const [family,setFamily]=useState('');
  const professions=PROFESSIONS.filter(p=>!family||p.family===family);
  const slides=mode==='universes'?universes.map(u=>({...u,path:universeLandingPath(u.id)})):professions.map(p=>({id:p.id,label:p.label,signature:p.family,cover:universes.find(u=>u.id===p.universe)?.cover||universes[0]?.cover||'',path:'/metiers/'+p.id}));
  const reduceMotion=useReducedMotion();
  const [playing,setPlaying]=useState(false);
  const [visible,setVisible]=useState(()=>!document.hidden);
  const count=slides.length;
  const current=slides[index%Math.max(1,count)];

  useEffect(()=>{
    const update=()=>setVisible(!document.hidden);
    document.addEventListener('visibilitychange',update);
    return ()=>document.removeEventListener('visibilitychange',update);
  },[]);
  useEffect(()=>{if(reduceMotion)setPlaying(false);},[reduceMotion]);
  useEffect(()=>{
    if(!playing||!visible||count<2)return;
    const timer=window.setTimeout(()=>setIndex(i=>(i+1)%count),SLIDE_DURATION);
    return ()=>window.clearTimeout(timer);
  },[playing,visible,index,count]);
  // Preload only the next image; do not download all twelve at once.
  useEffect(()=>{
    if(mode!=='universes'||count<2)return;
    const image=new window.Image();
    image.src=universeHeroImage(universes[(index+1)%count]);
  },[universes,index,count,mode]);
  function select(next:number){
    setPlaying(false);
    if(count)setIndex((next+count)%count);
  }
  if(!current)return null;
  return <section aria-label="Découvrir les univers AIME®" aria-roledescription="carrousel"
    className="relative isolate flex min-h-[min(780px,86svh)] flex-col justify-end overflow-hidden bg-ink text-white"
    onMouseEnter={()=>setPlaying(false)}
    onFocusCapture={e=>{if(!(e.target instanceof HTMLElement)||e.target.dataset.rotationControl!=='true')setPlaying(false);}}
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
        Commencer mon espace <ArrowRight size={14}/>
      </Link>
      <div className="mt-10 border-t border-white/35 pt-6 sm:mt-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div aria-live={playing?'off':'polite'} aria-atomic="true" role="group" aria-roledescription="diapositive" aria-label={format(index+1)+' sur '+format(count)}>
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/80">{mode==='universes'?'Univers':'Métier'} {format(index+1)} / {format(count)}</p>
            <Link to={current.path} className="mt-2 inline-flex items-center gap-3 text-2xl font-extrabold uppercase tracking-tight hover:underline sm:text-4xl">{current.label}<ArrowUpRight size={23}/></Link>
            <p className="mt-1 text-sm text-white/90">{current.signature}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label={mode==='universes'?'Univers précédent':'Métier précédent'} onClick={()=>select(index-1)} className="grid h-11 w-11 place-items-center border border-white/45 hover:bg-white/15 focus-visible:outline focus-visible:outline-white"><ArrowLeft size={18}/></button>
            <button type="button" data-rotation-control="true" aria-label={playing?'Mettre en pause le carrousel':'Lancer le carrousel'} onClick={()=>setPlaying(p=>!p)} className="grid h-11 w-11 place-items-center border border-white/45 hover:bg-white/15 focus-visible:outline focus-visible:outline-white">{playing?<Pause size={17}/>:<Play size={17}/>}</button>
            <button type="button" aria-label={mode==='universes'?'Univers suivant':'Métier suivant'} onClick={()=>select(index+1)} className="grid h-11 w-11 place-items-center border border-white/45 hover:bg-white/15 focus-visible:outline focus-visible:outline-white"><ArrowRight size={18}/></button>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-white/50 p-1" role="group" aria-label="Échelle PULSE">
          {(['universes','professions'] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>{setPlaying(false);setIndex(0);setMode(m)}} className={'min-h-11 rounded-full px-4 text-xs font-bold '+(mode===m?'bg-white text-ink':'text-white')}>{m==='universes'?'Univers':'Métiers'}</button>)}</div>
          {mode==='professions'&&<label className="text-xs">Famille <select className="ml-1 min-h-11 max-w-[190px] rounded bg-white px-2 text-ink" value={family} onChange={e=>{setPlaying(false);setIndex(0);setFamily(e.target.value)}}><option value="">Tous les métiers</option>{[...new Set(PROFESSIONS.map(p=>p.family))].map(f=><option key={f}>{f}</option>)}</select></label>}
          <span className="ml-auto text-xs font-semibold tracking-widest">PULSE · SPACE</span>
        </div>
        <div className="relative mt-3 rounded-2xl border border-white/35 bg-black/50 px-3 py-3 sm:px-5">
          <svg aria-hidden="true" viewBox="0 0 480 48" preserveAspectRatio="none" className="h-12 w-full">
          {slides.map((u,i)=>{const step=480/count,h=i===index?42:i%5===0?28:12;return <rect key={u.id} x={i*step+step*.25} y={(48-h)/2} width={Math.max(1,step*.5)} height={h} rx={Math.min(3,step*.25)} fill={i===index?'#fff':i<index?'#8fbbc9':'#b8b8b8'}/>})}
          </svg>
          <label className="sr-only" htmlFor="pulse-space-range">Choisir {mode==='universes'?'un univers':'un métier'}</label><input id="pulse-space-range" type="range" min={0} max={Math.max(0,count-1)} step={1} value={index} aria-valuetext={current.label+' — '+(index+1)+' sur '+count} onChange={e=>select(Number(e.target.value))} className="block h-11 w-full cursor-pointer accent-white"/>
          <div className="flex justify-between text-[10px] tabular-nums text-white/90"><span>01</span><span>{format(index+1)} / {format(count)}</span><span>{format(count)}</span></div>
        </div>
        {mode==='universes'&&<div className="mt-2 grid grid-cols-6 gap-1 sm:grid-cols-12" role="group" aria-label="Choisir un univers">{universes.map((u,i)=><button type="button" key={u.id} onClick={()=>select(i)} aria-label={'Afficher '+u.label} aria-current={i===index?'true':undefined} className="min-h-11 text-xs focus-visible:outline focus-visible:outline-white">{format(i+1)}<span className="sr-only"> {u.label}</span></button>)}</div>}
        {mode==='professions'&&<label className="mt-2 block text-xs">Accès direct<select value={index} onChange={e=>select(Number(e.target.value))} className="ml-2 min-h-11 max-w-full rounded bg-white px-2 text-ink">{slides.map((u,i)=><option key={u.id} value={i}>{format(i+1)} · {u.label}</option>)}</select></label>}
      </div>
    </div>
  </section>;
}

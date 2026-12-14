import {GridControls} from './GridGuides';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {Select} from './ui';
import './access-pulse.css';
const options=[['contrast','Contraste renforcé'],['large','Texte agrandi'],['motion','Réduire les animations'],['text','PULSE en liste'],['voice','Lecture vocale sur demande'],['haptic','Vibration sur demande']] as const;
type Key=typeof options[number][0];type Prefs=Record<Key,boolean>;
type ReadingMode='essential'|'standard'|'expert';
const defaults:Prefs={contrast:false,large:false,motion:false,text:false,voice:false,haptic:false};
const Context=createContext<{prefs:Prefs;toggle:(k:Key,v:boolean)=>void;mode:ReadingMode;setMode:(v:ReadingMode)=>void}>({prefs:defaults,toggle:()=>{},mode:'standard',setMode:()=>{}});
function readDevice(){try{return JSON.parse(localStorage.getItem('aime.access.device.v1')||'{}')||{}}catch{return {}}}
export function AccessProvider({children}:{children:ReactNode}){
 const [prefs,setPrefs]=useState<Prefs>(()=>{const raw=readDevice();return Object.fromEntries(options.map(([k])=>[k,raw[k]===true])) as Prefs});
 const [mode,setMode]=useState<ReadingMode>(()=>{const raw=readDevice().mode;return raw==='essential'||raw==='expert'?raw:'standard'});
 useEffect(()=>{const root=document.documentElement;for(const [k] of options)root.classList.toggle('aime-access-'+k,prefs[k]);root.dataset.unionReading=mode;try{localStorage.setItem('aime.access.device.v1',JSON.stringify({...prefs,mode}))}catch{}return()=>{for(const [k] of options)root.classList.remove('aime-access-'+k);delete root.dataset.unionReading}},[prefs,mode]);
 return <Context.Provider value={{prefs,toggle:(k,v)=>setPrefs(p=>({...p,[k]:v})),mode,setMode}}>{children}</Context.Provider>
}
export const useAccess=()=>useContext(Context);
export default function AccessPreferences(){const {prefs,toggle,mode,setMode}=useAccess();return <fieldset className="mt-4 border-t border-line pt-3"><legend className="text-sm font-bold">ACCESS · Mon ergonomie</legend><label className="block text-sm font-semibold">Confort de lecture<Select value={mode} onChange={e=>setMode(e.target.value as ReadingMode)} className="mt-2"><option value="essential">Essentiel · commandes explicites</option><option value="standard">Standard · interface habituelle</option><option value="expert">Expert · réglages avancés</option></Select></label><p className="my-2 text-sm text-muted">Changez de présentation à tout moment. Vos données et vos droits restent identiques.</p>{options.map(([k,label])=><label key={k} className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={prefs[k]} onChange={e=>toggle(k,e.target.checked)}/>{label}</label>)}<p className="text-xs text-muted">Préférences de cet appareil, communes aux espaces. Aucune information médicale demandée. Voix et vibration selon compatibilité.</p><details className="mt-3"><summary className="cursor-pointer text-sm font-semibold">Réglages de grille</summary><GridControls/></details></fieldset>}

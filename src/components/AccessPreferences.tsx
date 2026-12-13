import {GridControls} from './GridGuides';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
const options=[['contrast','Contraste renforcé'],['large','Texte agrandi'],['motion','Réduire les animations'],['text','PULSE en liste'],['voice','Lecture vocale sur demande'],['haptic','Vibration sur demande']] as const;
type Key=typeof options[number][0];type Prefs=Record<Key,boolean>;
const defaults:Prefs={contrast:false,large:false,motion:false,text:false,voice:false,haptic:false};
const Context=createContext<{prefs:Prefs;toggle:(k:Key,v:boolean)=>void}>({prefs:defaults,toggle:()=>{}});
export function AccessProvider({children}:{children:ReactNode}){const [prefs,setPrefs]=useState<Prefs>(()=>{try{const raw=JSON.parse(localStorage.getItem('aime.access.device.v1')||'{}');return Object.fromEntries(options.map(([k])=>[k,raw[k]===true])) as Prefs}catch{return defaults}});
 useEffect(()=>{const root=document.documentElement;for(const [k] of options)root.classList.toggle('aime-access-'+k,prefs[k]);try{localStorage.setItem('aime.access.device.v1',JSON.stringify(prefs))}catch{}return()=>{for(const [k] of options)root.classList.remove('aime-access-'+k)}},[prefs]);
 return <Context.Provider value={{prefs,toggle:(k,v)=>setPrefs(p=>({...p,[k]:v}))}}>{children}</Context.Provider>}
export const useAccess=()=>useContext(Context);
export default function AccessPreferences(){const {prefs,toggle}=useAccess();return <fieldset className="mt-4 border-t border-line pt-3"><legend className="text-sm font-bold">ACCESS · Mon ergonomie</legend>{options.map(([k,label])=><label key={k} className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={prefs[k]} onChange={e=>toggle(k,e.target.checked)}/>{label}</label>)}<p className="text-xs text-muted">Préférences de cet appareil, sans information médicale. Voix et vibration selon compatibilité.</p><GridControls/></fieldset>}

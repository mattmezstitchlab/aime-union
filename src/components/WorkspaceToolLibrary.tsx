import {useState,useEffect} from 'react';
import {Search,Star,History,ArrowRight,LayoutGrid,CalendarDays,ShoppingBag,Users,BookOpen,Globe,Heart,Layers,Music2,MessageCircle,Wallet} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {useAccess} from './AccessPreferences';
import {useSpaces} from '../contexts/SpacesContext';
import {UNIVERSES,ENGINE_INSTRUMENTS} from '../lib/universes';
import {PROFESSIONS} from '../lib/professionRegistry';
import {WORKSHOP_TOOLS,relevantWorkshopTools,workspaceTools} from '../lib/workshopRegistry';
import {WORKSPACE_COMMAND,PULSE_OPEN} from '../lib/capsuleEvents';
import {Select} from './ui';
import {normalizeSearch as normalize} from '../lib/searchRegistry';
export default function WorkspaceToolLibrary({onOpen}:{onOpen:()=>void}){
 const {activeSpace:space,data,updateSpace}=useSpaces();
 const {mode}=useAccess();const {user}=useAuth();
 const storageKey='union.tool-preferences.v1:'+user?.id+':'+(space?.id||'account');
 const [preferences,setPreferences]=useState<{key:string;favorites:string[];recent:string[]}>(()=>({key:'',favorites:[],recent:[]}));
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem(storageKey)||'{}');const clean=(v:unknown)=>Array.isArray(v)?[...new Set(v.filter((x):x is string=>typeof x==='string'))].slice(0,20):[];setPreferences({key:storageKey,favorites:clean(p.favorites),recent:clean(p.recent)})}catch{setPreferences({key:storageKey,favorites:[],recent:[]})}},[storageKey]);
 const prefs=preferences.key===storageKey?preferences:{key:storageKey,favorites:[],recent:[]};
 function updatePrefs(p:typeof prefs){setPreferences(p);try{localStorage.setItem(storageKey,JSON.stringify(p))}catch{}}
 function favorite(id:string){updatePrefs({...prefs,favorites:prefs.favorites.includes(id)?prefs.favorites.filter(v=>v!==id):[...prefs.favorites,id].slice(-20)})}
 function remember(id:string){updatePrefs({...prefs,recent:[id,...prefs.recent.filter(v=>v!==id)].slice(0,8)})}
 function order(id:string){const recent=prefs.recent.indexOf(id);return prefs.favorites.includes(id)?0:recent>=0?1+recent:100}
 const [onlyFavorites,setOnlyFavorites]=useState(false);
 const [marketFilter,setMarketFilter]=useState<'all'|'active'|'available'>('all');
 const [trialId,setTrialId]=useState<string|null>(null);
 const daily=[{id:'time',label:'Agenda',description:'Temps, occupation et rendez-vous.',Icon:CalendarDays},{id:'music',label:'Musique',description:'Lecteur et forme d’onde audio.',Icon:Music2},{id:'messages',label:'Messages',description:'Échanges de vos équipes mariage.',Icon:MessageCircle},{id:'budget',label:'Budget',description:'Dépenses et honoraires renseignés.',Icon:Wallet}] as const;
 const star=(id:string,label:string)=><button type="button" className="union-tool-star" aria-label={(prefs.favorites.includes(id)?'Retirer des favoris : ':'Ajouter aux favoris : ')+label} aria-pressed={prefs.favorites.includes(id)} onClick={()=>favorite(id)}><Star size={18} fill={prefs.favorites.includes(id)?'currentColor':'none'}/></button>;

 const [query,setQuery]=useState(''),[universe,setUniverse]=useState(''),[profession,setProfession]=useState(''),[busy,setBusy]=useState(''),[notice,setNotice]=useState('');
 const selectedProfession=PROFESSIONS.find(p=>p.id===profession);
 const actualProfession=PROFESSIONS.find(p=>p.id===(space?.branding?.profession as {id?:string}|undefined)?.id);
 const owned=!!space&&!!data?.workspaces.some(s=>s.id===space.id);
 const active=space?workspaceTools(space.universe,actualProfession,space.branding):[];
 const defaults=space?relevantWorkshopTools(space.universe,actualProfession):[];
 const matching=UNIVERSES.filter(u=>(!universe||u.id===universe)&&(!selectedProfession||u.id===selectedProfession.universe));
 const related=matching.flatMap(u=>relevantWorkshopTools(u.id,selectedProfession));
 const q=normalize(query.trim());
 const visible=WORKSHOP_TOOLS.filter(t=>!['spaces','time'].includes(t.id)&&(!universe&&!profession||related.some(x=>x.id===t.id))&&normalize(t.label+' '+t.description+' '+matching.filter(u=>relevantWorkshopTools(u.id).some(x=>x.id===t.id)).map(u=>u.label).join(' ')).includes(q));
 const catalog=matching.flatMap(u=>(u.workshop||[]).map(t=>({...t,universe:u.label})));
 const grouped=Array.from(new Map(catalog.map(t=>[t.label+'|'+t.route,t])).values()).filter(t=>normalize(t.label+' '+t.universe).includes(q));
 const engine=ENGINE_INSTRUMENTS.filter(t=>normalize(t.label).includes(q));
 async function toggle(id:string,remove=false){
  if(!space||!owned||busy||id==='wedding'||id==='spaces')return;
  setBusy(id);setNotice('');
  try{const extras=Array.isArray(space.branding.toolLibrary)?space.branding.toolLibrary.filter((v):v is string=>typeof v==='string'):[];await updateSpace(space.id,{branding:{...space.branding,toolLibrary:remove?extras.filter(v=>v!==id):[...new Set([...extras,id])]}});setNotice(remove?'Outil retiré de la boîte. Données conservées.':'Outil ajouté à cet espace.');setTrialId(null);}catch(e){setNotice(e instanceof Error?e.message:'Modification impossible.')}finally{setBusy('')}
 }
 function open(id:string){remember(id);if(daily.some(t=>t.id===id)){onOpen();window.dispatchEvent(new CustomEvent(PULSE_OPEN,{detail:id}));return}window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:'tool:'+id}));onOpen()}
 const availableTools=[...daily,...(owned?active.filter(t=>!['spaces','time'].includes(t.id)):[])];
 const resume=prefs.recent.map(id=>availableTools.find(t=>t.id===id)).find(Boolean);
 const dailyVisible=daily.filter(t=>normalize(t.label+' '+t.description).includes(q)&&(!onlyFavorites||prefs.favorites.includes(t.id)));
 const spaceVisible=visible.filter(t=>(!onlyFavorites||prefs.favorites.includes(t.id)&&owned&&active.some(x=>x.id===t.id))&&(marketFilter==='all'||(marketFilter==='active'?owned&&active.some(x=>x.id===t.id):owned&&t.id!=='wedding'&&!active.some(x=>x.id===t.id))));
 const trial=visible.find(t=>t.id===trialId);
 return <div className="space-y-4">
 <p className="text-sm text-muted">Retrouvez vos instruments quotidiens et les outils de cet espace.</p>
 <label className="flex items-center gap-2 rounded-md border border-line p-3"><Search size={16}/><input aria-label="Rechercher un outil" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Agenda, souvenirs, budget…" className="min-w-0 flex-1 bg-transparent text-base outline-none"/></label>
 <div className="flex flex-wrap items-center gap-2"><button type="button" className="union-me-back" aria-pressed={!onlyFavorites} onClick={()=>setOnlyFavorites(false)}>Tous les outils</button><button type="button" className="union-me-back" aria-pressed={onlyFavorites} onClick={()=>setOnlyFavorites(true)}><Star size={16}/> Favoris</button><span className="text-xs text-muted">Préférences de cet appareil</span></div>
 {!q&&!onlyFavorites&&resume&&<button type="button" className="union-resume-tool" onClick={()=>open(resume.id)}><History size={22} aria-hidden="true"/><span><span className="block text-xs text-muted">Reprendre mon dernier instrument</span><strong className="block text-base">{resume.label}</strong></span><ArrowRight size={20} aria-hidden="true"/></button>}
 {dailyVisible.length>0&&<section aria-label="Activité quotidienne"><h3 className="mb-3 text-base font-semibold">Mon activité</h3><div className="union-mega-grid">{[...dailyVisible].sort((a,b)=>order(a.id)-order(b.id)).map(({id,label,description,Icon})=><div key={id} className="union-mega-tool"><button type="button" className="union-mega-tile" onClick={()=>open(id)}><span className="union-mega-icon"><Icon size={22}/></span><span className="union-mega-copy"><strong>{label}</strong><span>{description}</span>{prefs.recent.includes(id)&&<span className="union-mega-status">Utilisé récemment</span>}</span></button>{star(id,label)}</div>)}</div></section>}
 <h3 className="text-base font-semibold">MARKET · Instruments de cet espace</h3><div className="flex flex-wrap gap-2">{([["all","Tous"],["active","Activés"],["available","Disponibles"]] as const).map(([id,label])=><button type="button" key={id} className="union-me-back" aria-pressed={marketFilter===id} onClick={()=>{setMarketFilter(id);setTrialId(null)}}>{label}</button>)}</div>{trial&&owned&&!active.some(t=>t.id===trial.id)&&<section className="space-y-3 rounded-xl bg-[#202020] p-4" aria-label="Vérifier avant activation"><h4 className="text-lg font-semibold">{trial.label}</h4><p className="text-sm">{trial.description}</p><p className="text-sm text-muted">Activation dans {space?.title}. Le moteur existant est utilisé, aucune donnée fictive n’est créée. Le retrait de la boîte ne supprime pas les données.</p><div className="flex flex-wrap gap-3"><button type="button" className="union-me-back" disabled={!!busy} onClick={()=>void toggle(trial.id)}>Activer dans cet espace</button><button type="button" className="union-me-back" onClick={()=>setTrialId(null)}>Annuler</button></div></section>}
 {!space&&<p className="text-xs text-muted">Créez un espace pour activer des instruments.</p>}
 
 <details className="text-sm"><summary className="min-h-11 cursor-pointer py-2 font-semibold">Filtres · Univers et métiers</summary><div className="mt-2 grid gap-2"><Select aria-label="Univers" value={universe} onChange={e=>{setUniverse(e.target.value);setProfession('')}}><option value="">Tous les univers</option>{UNIVERSES.map(u=><option key={u.id} value={u.id}>{u.label}</option>)}</Select><Select aria-label="Métier" value={profession} onChange={e=>setProfession(e.target.value)}><option value="">Tous les métiers</option>{PROFESSIONS.filter(p=>!universe||p.universe===universe).map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</Select></div></details>
 {notice&&<p role="status" className="text-xs">{notice}</p>}
 {!dailyVisible.length&&!spaceVisible.length&&q&&<p role="status" className="py-3 text-sm text-muted">Aucun outil correspondant.</p>}
 {onlyFavorites&&!dailyVisible.length&&!spaceVisible.length&&<p role="status" className="py-4 text-sm text-muted">Aucun favori dans cette sélection. Utilisez les étoiles dans Tous les outils.</p>}
 <div className="union-mega-grid">{[...spaceVisible].sort((a,b)=>order(a.id)-order(b.id)||Number(active.some(x=>x.id===b.id))-Number(active.some(x=>x.id===a.id))).map(t=>{const added=owned&&active.some(x=>x.id===t.id);const base=t.id==='memoria'||defaults.some(x=>x.id===t.id);const Icon=({site:Globe,time:CalendarDays,booking:CalendarDays,shop:ShoppingBag,relations:Users,journal:BookOpen,memoria:BookOpen,wedding:Heart,one:Layers} as Record<string,typeof LayoutGrid>)[t.id]||LayoutGrid;return <div key={t.id} className="union-mega-tool"><button type="button" className="union-mega-tile" disabled={!added&&(!owned||!!busy||t.id==='wedding')} aria-label={added?'Ouvrir '+t.label:'Ajouter '+t.label} onClick={()=>added?open(t.id):setTrialId(t.id)}><span className="union-mega-icon"><Icon size={22}/></span><span className="union-mega-copy"><strong>{t.label}</strong><span>{t.description}</span>{added&&prefs.recent.includes(t.id)&&<span className="union-mega-status">Utilisé récemment</span>}{!added&&<span className="union-mega-status">{busy===t.id?'Activation…':t.id==='wedding'?'Réservé au mariage':owned?'À configurer':'Espace requis'}</span>}</span></button>{added&&star(t.id,t.label)}{added&&!base&&<button type="button" className="union-mega-remove" disabled={!!busy||!owned} onClick={()=>void toggle(t.id,true)} aria-label={'Retirer '+t.label}>Retirer</button>}</div>})}</div>
 <details className="border-t border-line pt-3" hidden={onlyFavorites} open={q?true:undefined}><summary className="cursor-pointer text-sm font-bold">Catalogue des univers · {grouped.length} entrées</summary><p className="mt-2 text-xs text-muted">Références métier uniquement. Elles ne constituent pas des instruments installables.</p><div className="mt-2 divide-y divide-line">{grouped.map(t=><div key={t.label+'|'+t.route} className="py-2"><p className="text-sm font-semibold">{t.label}</p><p className="text-xs text-muted">{t.universe} · Référencé</p></div>)}</div></details>
 <details className="border-t border-line pt-3" hidden={onlyFavorites||mode==='essential'} open={mode==='expert'?true:undefined}><summary className="cursor-pointer text-sm font-bold">Moteurs communs · {engine.length}</summary>{engine.map(t=><p key={t.id} className="border-b border-line py-2 text-sm">{t.label}</p>)}</details>
 </div>
}

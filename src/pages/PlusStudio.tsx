import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Plus } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { apiSend } from '../lib/api';
import { Button, Card, Field, Select, Spinner, ErrorState } from '../components/ui';

const ONE = 'https://aime-one.omnibar.workers.dev';
type Contract = { id: string; name: string; description: string; version: string; license: string; state: string; dependencies: unknown[]; bindings: unknown[] };
type Catalog = { engine: string; instruments: Contract[] };
// The optional preview origin is set by the deployment, never by visitor input.
const trialOrigin = (() => {
  try {
    const url = new URL(import.meta.env.VITE_ONE_STUDIO_PREVIEW_URL || '');
    if (url.protocol === 'https:' && url.hostname.endsWith('.omnibar.workers.dev') &&
      !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash && !url.port &&
      (url.hostname.startsWith('aime-one.') || url.hostname.split('.')[0].endsWith('-aime-one') || url.hostname.includes('.aime-one.'))) return url.origin;
  } catch { /* use the public native demo */ }
  return '';
})();
const demoUrl = (id: string) => trialOrigin
  ? trialOrigin + '/?autonome=1&unionTrial=' + encodeURIComponent(id)
  : ONE + '/?instrument=' + encodeURIComponent(id) + '&demo=1';
function readProposal() {
  const match = window.location.hash.match(/^#proposition-one=([^&]+)$/);
  if (!match) return '';
  try {
    const value = decodeURIComponent(match[1]);
    return /^(agenda|calendar|timeline)@[0-9]+\.[0-9]+\.[0-9]+$/.test(value) ? value : '';
  } catch { return ''; }
}

export default function PlusStudio() {
  const { data, activeSpace, setActiveSpace, loading, error: spacesError, refresh } = useSpaces();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [proposal, setProposal] = useState(readProposal);
  const [busy, setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [confirmed,setConfirmed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    let active = true;
    setCatalog(null); setError('');
    (async () => {
      try {
        // Public contract only. Never send a UNION JWT, identity or workspace.
        const response = await fetch(ONE + '/api/union', {
          credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
          cache: 'no-store', signal: controller.signal,
        });
        if (!response.ok) throw new Error('Catalogue indisponible.');
        const raw = await response.json();
        if (raw?.protocol !== 'aime-one/union/v1' || raw?.mode !== 'catalogue-only' ||
            typeof raw.engine !== 'string' || !Array.isArray(raw.instruments)) throw new Error('Contrat ONE non reconnu.');
        const instruments: Contract[] = raw.instruments.filter((x: any) =>
          x && ['agenda', 'calendar', 'timeline'].includes(x.id) &&
          ['name','description','version','license','state'].every(k => typeof x[k] === 'string') &&
          Array.isArray(x.dependencies) && Array.isArray(x.bindings)
        ).map((x: Contract) => ({
          id: x.id, name: x.name, description: x.description, version: x.version, license: x.license,
          state: x.state, dependencies: x.dependencies, bindings: x.bindings,
        }));
        if (active) setCatalog({ engine: raw.engine, instruments });
      } catch {
        if (active) setError('Le catalogue public ONE ne répond pas ou son contrat a changé. Aucun instrument n’a été installé.');
      } finally { window.clearTimeout(timer); }
    })();
    return () => { active = false; controller.abort(); window.clearTimeout(timer); };
  }, [attempt]);

  const owned = data?.workspaces || [];
  const selected = owned.find(space => space.id === activeSpace?.id);
  const proposed = catalog?.instruments.find(tool => tool.id + '@' + tool.version === proposal && tool.state === 'available');
  const supported: Record<string,string> = {agenda:'1.0.0',calendar:'1.1.0',timeline:'1.0.0'};
  const installed = Object.entries(supported).filter(([id,v])=>selected?.instruments?.includes('one-view:'+id+'@'+v));
  useEffect(()=>{setConfirmed(false);setNotice('');},[selected?.id,proposal]);
  async function change(id:string,version:string,operation:'activate'|'remove') {
    if (!selected || busy || (operation==='activate' && !confirmed)) return;
    if (operation==='remove' && !window.confirm('Retirer cette vue ? Les rendez-vous restent intacts.')) return;
    setBusy(true);setNotice('');
    try {
      await apiSend('/api/universe','POST',{action:'one-view',operation,workspace_id:selected.id,instrument_id:id,version,confirmed:true});
      await refresh();
      setNotice(operation==='activate'?'Représentation activée dans '+selected.title+'.':'Représentation retirée. Les événements restent intacts.');
      setConfirmed(false);
    } catch(e){setNotice(e instanceof Error?e.message:'Action impossible.');}
    finally{setBusy(false);}
  }
  return <main className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
      <Link to="/espaces" className="text-sm font-semibold">UNION · Mes espaces</Link>
      <a href={ONE} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm">Ouvrir ONE <ArrowUpRight size={14} /></a>
    </div>
    <div className="my-12 flex items-center justify-center gap-6 text-center">
      <div><p className="text-6xl font-extrabold tracking-tighter">AI</p><p className="text-xs tracking-widest">ONE</p></div>
      <Plus size={40} strokeWidth={1} />
      <div><p className="text-6xl font-extrabold tracking-tighter">ME</p><p className="text-xs tracking-widest">UNION</p></div>
    </div>
    <h1 className="text-3xl font-extrabold uppercase tracking-tight">Studio +</h1>
    <p className="mt-3 max-w-3xl text-sm text-muted">Choisissez un instrument, découvrez-le dans le véritable atelier ONE, puis retrouvez votre contexte UNION. Les essais utilisent des démonstrateurs indépendants ; vos données restent privées.</p>
    {spacesError && <div className="mt-4"><ErrorState message={spacesError} onRetry={refresh} /></div>}
    {proposal && <Card className="mt-6 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold uppercase">Proposition ONE</h2>
          <p className="mt-2 text-sm">{proposed ? proposed.name + ' · v' + proposed.version : proposal}</p>
          <p className="mt-2 text-xs text-muted">{proposed ? 'Référence retrouvée dans le catalogue public. Cette proposition n’est ni une autorisation, ni une installation.' : catalog ? 'Version non reconnue ou indisponible : aucune action possible.' : 'Vérification du catalogue en cours.'}</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => {setProposal('');window.history.replaceState(null,'',window.location.pathname + window.location.search)}}>Fermer</Button>
      </div>
    </Card>}
    {notice && <p role="status" className="mt-4 border border-line p-3 text-sm">{notice}</p>}
    <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1fr]">
      <Card className="p-5">
        <h2 className="text-xl font-bold uppercase">01 · Instruments ONE</h2>
        {!catalog && !error ? <Spinner label="Lecture du catalogue public…" /> : error ? <ErrorState message={error} onRetry={() => setAttempt(x => x + 1)} /> :
          <div className="mt-5 space-y-3">
            <p className="text-xs text-muted">Moteur {catalog?.engine} · Catalogue en lecture seule · Essai natif {trialOrigin ? 'Preview' : 'public'}</p>
            {catalog?.instruments.map(tool => <div key={tool.id} className="border border-line p-4">
              <p className="font-semibold">{tool.name} · {tool.version}</p>
              <p className="mt-2 text-sm text-muted">{tool.description}</p>
              <p className="mt-2 text-xs text-muted">Licence {tool.license} · État : {tool.state}</p>
              {tool.state === 'available' && <a className="mt-3 inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2 text-xs font-semibold uppercase text-white" href={demoUrl(tool.id)} target="_blank" rel="noopener noreferrer">Essayer dans ONE <ArrowUpRight size={14}/></a>}
            </div>)}
            {!catalog?.instruments.length && <p className="text-sm">Aucun des trois instruments attendus dans le catalogue.</p>}
          </div>}
      </Card>
      <Card className="p-5">
        <h2 className="text-xl font-bold uppercase">02 · Votre contexte UNION</h2>
        <p className="my-3 text-sm text-muted">Le choix de l’espace reste dans UNION. Il ne constitue pas une délégation de droits à ONE.</p>
        {loading ? <Spinner /> : <Field label="Espace personnel">
          <Select disabled={busy} value={selected ? String(selected.id) : ''} onChange={e => { if (e.target.value) setActiveSpace(Number(e.target.value)); }}>
            <option value="">Choisir un espace</option>
            {owned.map(space => <option key={space.id} value={space.id}>{space.title}</option>)}
          </Select>
        </Field>}
        {proposed && selected && supported[proposed.id]===proposed.version && <div className="mt-5 border border-line p-4">
          <p className="font-semibold">{proposed.name} · {selected.title}</p>
          <p className="mt-2 text-sm text-muted">Active une représentation native UNION liée à cette version publique. Aucun code ONE installé, aucune donnée envoyée à ONE.</p>
          {installed.some(([id])=>id===proposed.id) ? <p className="mt-3 text-sm font-semibold">Déjà activée dans cet espace.</p> : <>
            <label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/> J’autorise cette vue locale à afficher les rendez-vous de cet espace.</label>
            <Button className="mt-3" disabled={!confirmed||busy} loading={busy} onClick={()=>change(proposed.id,proposed.version,'activate')}>Activer dans mon espace</Button>
          </>}
        </div>}
        {installed.length>0 && <div className="mt-5 border-t border-line pt-4">
          <h3 className="font-bold uppercase text-sm">Représentations activées</h3>
          {installed.map(([id,v])=><div key={id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-line p-3">
            <Link className="text-sm font-semibold" to={'/agenda-personnel?space='+selected!.id+'&view='+id}>{({agenda:'Agenda',calendar:'Calendrier',timeline:'Timeline'} as Record<string,string>)[id]} · {v} ↗</Link>
            <Button size="sm" variant="outline" disabled={busy} onClick={()=>change(id,v,'remove')}>Retirer</Button>
          </div>)}
        </div>}
        <div className="mt-5 border-t border-line pt-4">
          <p className="font-semibold">Agenda natif UNION</p>
          <p className="mt-2 text-sm text-muted">Vos rendez-vous privés sont enregistrés à leur source. Cette ouverture ne remplace pas l’installation future du moteur ONE.</p>
          <Link className="mt-4 inline-flex items-center gap-2 border border-ink px-4 py-2 text-xs font-semibold uppercase" to="/agenda-personnel"><CalendarDays size={14} /> Ouvrir mon agenda</Link>
        </div>
      </Card>
    </div>
  </main>;
}

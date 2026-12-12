import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Plus } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { Button, Card, Field, Select, Input, Spinner, ErrorState } from '../components/ui';

const ONE = 'https://aime-one.omnibar.workers.dev';
type Contract = { id: string; name: string; description: string; version: string; license: string; state: string; dependencies: unknown[]; bindings: unknown[] };
type Catalog = { engine: string; instruments: Contract[] };
type Sample = { title: string; date: string; space: string };

export default function PlusStudio() {
  const { data, activeSpace, setActiveSpace, loading, error: spacesError, refresh } = useSpaces();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [sample, setSample] = useState<Sample[]>([
    { title: 'Répétition', date: '2027-01-15', space: 'Artiste' },
    { title: 'Présentation du projet', date: '2027-01-18', space: 'Design' },
    { title: 'Atelier collectif', date: '2027-01-20', space: 'Association' },
  ]);
  const [trial, setTrial] = useState(false);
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
  const agenda = catalog?.instruments.find(tool => tool.id === 'agenda');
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
    <p className="mt-3 max-w-3xl text-sm text-muted">Pilote : lire le catalogue public ONE, choisir un espace et expérimenter une représentation temporelle. Aucun transfert de vos données vers ONE, aucune installation externe automatique.</p>
    {spacesError && <div className="mt-4"><ErrorState message={spacesError} onRetry={refresh} /></div>}
    <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1fr]">
      <Card className="p-5">
        <h2 className="text-xl font-bold uppercase">01 · Instruments ONE</h2>
        {!catalog && !error ? <Spinner label="Lecture du catalogue public…" /> : error ? <ErrorState message={error} onRetry={() => setAttempt(x => x + 1)} /> :
          <div className="mt-5 space-y-3">
            <p className="text-xs text-muted">Moteur {catalog?.engine} · Catalogue en lecture seule</p>
            {catalog?.instruments.map(tool => <div key={tool.id} className="border border-line p-4">
              <p className="font-semibold">{tool.name} · {tool.version}</p>
              <p className="mt-2 text-sm text-muted">{tool.description}</p>
              <p className="mt-2 text-xs text-muted">Licence {tool.license} · État : {tool.state}</p>
              {tool.id === 'agenda' && <Button className="mt-3" size="sm" onClick={() => setTrial(true)}>Essayer la représentation</Button>}
            </div>)}
            {!catalog?.instruments.length && <p className="text-sm">Aucun des trois instruments attendus dans le catalogue.</p>}
          </div>}
      </Card>
      <Card className="p-5">
        <h2 className="text-xl font-bold uppercase">02 · Votre contexte UNION</h2>
        <p className="my-3 text-sm text-muted">Le choix de l’espace reste dans UNION. Il ne constitue pas une délégation de droits à ONE.</p>
        {loading ? <Spinner /> : <Field label="Espace personnel">
          <Select value={selected ? String(selected.id) : ''} onChange={e => { if (e.target.value) setActiveSpace(Number(e.target.value)); }}>
            <option value="">Choisir un espace</option>
            {owned.map(space => <option key={space.id} value={space.id}>{space.title}</option>)}
          </Select>
        </Field>}
        <div className="mt-5 border-t border-line pt-4">
          <p className="font-semibold">Agenda natif UNION</p>
          <p className="mt-2 text-sm text-muted">Vos rendez-vous privés sont enregistrés à leur source. Cette ouverture ne remplace pas l’installation future du moteur ONE.</p>
          <Link className="mt-4 inline-flex items-center gap-2 border border-ink px-4 py-2 text-xs font-semibold uppercase" to="/agenda-personnel"><CalendarDays size={14} /> Ouvrir mon agenda</Link>
        </div>
      </Card>
    </div>
    {trial && agenda && <Card className="mt-6 p-5">
      <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold uppercase">03 · Simulation isolée</h2><Button variant="outline" size="sm" onClick={() => setTrial(false)}>Fermer</Button></div>
      <p className="my-3 text-sm text-muted">Données fictives, représentation locale inspirée du contrat Agenda {agenda.version}. Aucun moteur distant exécuté. Aucun enregistrement dans UNION.</p>
      {sample.slice().sort((a,b) => a.date.localeCompare(b.date)).map(item => <div key={item.space} className="grid gap-3 border-t border-line py-3 sm:grid-cols-[160px_1fr_120px]">
        <Input aria-label={'Date ' + item.title} type="date" value={item.date} onChange={e => setSample(prev => prev.map(x => x.space === item.space ? {...x,date:e.target.value} : x))} />
        <p className="self-center text-sm font-medium">{item.title}</p><p className="self-center text-xs text-muted">{item.space}</p>
      </div>)}
    </Card>}
  </main>;
}

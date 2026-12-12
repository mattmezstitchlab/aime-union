import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpenCheck,
  Briefcase,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  Presentation,
  Send,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStudio } from '../contexts/StudioContext';
import { countdownParts, formatDate, initials } from '../lib/format';
import { Button, Spinner, ErrorState, Field, Input } from './ui';

const NAV = [
  { to: '/studio', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/studio/editeur', label: 'Éditeur du site', icon: BookOpenCheck },
  { to: '/studio/invites', label: 'Invités & RSVP', icon: Users },
  { to: '/studio/plan-de-table', label: 'Plan de table', icon: ClipboardList },
  { to: '/studio/prestataires', label: 'Prestataires', icon: Briefcase },
  { to: '/studio/planning', label: 'Programme', icon: CalendarDays },
  { to: '/studio/jour-j', label: 'Jour J', icon: Presentation },
  { to: '/studio/taches', label: 'Tâches', icon: ListChecks },
  { to: '/studio/budget', label: 'Budget', icon: Wallet },
  { to: '/studio/idees', label: 'Idées', icon: Lightbulb },
  { to: '/studio/communication', label: 'Communication', icon: Send },
  { to: '/studio/messages', label: 'Messages', icon: Mail },
  { to: '/studio/reglages', label: 'Réglages', icon: Settings },
];

export default function StudioLayout() {
  const { wedding, bundle, loading, error, refresh, needsWedding, createWedding } = useStudio();
  const [form,setForm] = useState({partner_a:'',partner_b:'',wedding_date:'',venue:'',city:''});
  const [creating,setCreating] = useState(false);
  const [createError,setCreateError] = useState('');
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const countdown = useMemo(() => countdownParts(wedding?.wedding_date), [wedding?.wedding_date]);
  const current = NAV.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  );

  const publicUrl = wedding ? `${window.location.origin}/site/${wedding.slug}` : '';

  const copyLink = async () => {
    try {
      if (!bundle?.publicEnabled || !wedding?.published) return;
      await navigator.clipboard.writeText(publicUrl);
    } catch {
      /* clipboard indisponible */
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <Spinner label="Ouverture de l’atelier…" />
      </div>
    );
  }

  if (needsWedding && !error) return <main className="mx-auto max-w-2xl p-6 sm:py-20">
    <Link to="/espaces" className="text-sm font-bold uppercase">UNION · Mes espaces</Link>
    <p className="mt-12 index-tag">[MARIAGE]</p><h1 className="mt-4 text-4xl font-extrabold uppercase tracking-tight">Créons votre mariage.</h1>
    <p className="my-5 text-sm text-muted">Un mini-site privé, un atelier et toutes vos listes. Aucune donnée fictive dans votre projet.</p>
    <form className="space-y-4" onSubmit={async e=>{e.preventDefault();if(creating)return;setCreating(true);setCreateError('');try{await createWedding({...form,wedding_date:form.wedding_date+'T12:00:00Z'});}catch(e){setCreateError(e instanceof Error?e.message:'Création impossible.');}finally{setCreating(false);}}}>
      <Field label="Premier prénom"><Input required maxLength={100} value={form.partner_a} onChange={e=>setForm({...form,partner_a:e.target.value})}/></Field>
      <Field label="Second prénom"><Input required maxLength={100} value={form.partner_b} onChange={e=>setForm({...form,partner_b:e.target.value})}/></Field>
      <Field label="Date du mariage"><Input required type="date" value={form.wedding_date} onChange={e=>setForm({...form,wedding_date:e.target.value})}/></Field>
      <Field label="Lieu (facultatif)"><Input value={form.venue} onChange={e=>setForm({...form,venue:e.target.value})}/></Field>
      <Field label="Ville (facultative)"><Input value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></Field>
      {createError && <p role="alert" className="text-sm">{createError}</p>}
      <Button type="submit" loading={creating}>Créer mon atelier privé</Button>
      <Link to="/site/demonstration" className="ml-4 text-sm underline">Voir un exemple</Link>
    </form>
  </main>;

  if (error || !wedding) {
    return (
      <div className="grid min-h-screen place-items-center bg-white p-6">
        <div className="w-full max-w-md">
          <ErrorState message={error || 'Mariage introuvable.'} onRetry={refresh} />
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-5">
        <Link to="/studio" className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">
          Union
        </Link>
        <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center border border-ink text-[0.8rem] font-bold uppercase">
            {initials(wedding.partner_a, wedding.partner_b)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[0.82rem] font-bold uppercase tracking-[-0.01em]">{wedding.title}</p>
            <p className="truncate text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted">
              {formatDate(wedding.wedding_date)}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-px overflow-y-auto px-3 py-4">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  isActive ? 'bg-ink text-white' : 'text-ink2 hover:bg-sand hover:text-ink'
                }`
              }
            >
              <Icon size={14} strokeWidth={1.7} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-line px-4 py-4">
        <div className="mb-3 border border-line p-3">
          <p className="text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-muted">
            {countdown.past ? 'Mariage passé' : 'Jours restants'}
          </p>
          <p className="mt-1 text-[1.6rem] font-extrabold leading-none tracking-[-0.04em]">
            {countdown.past ? '—' : countdown.days}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-muted">
            {user?.email}
          </span>
          <button
            onClick={() => signOut()}
            className="grid h-8 w-8 place-items-center text-muted transition-colors hover:bg-sand hover:text-ink"
            title="Se déconnecter"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      <aside className="fixed bottom-0 top-[76px] left-0 z-40 hidden w-[264px] border-r border-line bg-white lg:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/45" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[278px] border-r border-line bg-white">
            <button
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-4 z-10 grid h-9 w-9 place-items-center text-muted hover:bg-sand"
              aria-label="Fermer le menu"
            >
              <X size={18} />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-[76px] z-30 border-b border-line bg-white/92 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(true)}
                className="grid h-10 w-10 place-items-center border border-line text-ink lg:hidden"
                aria-label="Ouvrir le menu"
              >
                <Menu size={17} />
              </button>
              <div>
                <p className="text-[0.56rem] font-semibold uppercase tracking-[0.22em] text-muted">Atelier</p>
                <h1 className="text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
                  {current?.label || 'Tableau de bord'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button disabled={!bundle?.publicEnabled || !wedding.published} variant="outline" size="sm" onClick={copyLink} className="hidden sm:inline-flex">
                Copier le lien
              </Button>
              <Link
                to={`/site/${wedding.slug}`}
                target="_blank"
                className="inline-flex h-9 items-center gap-2 border border-ink bg-ink px-3.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#242422]"
              >
                <ExternalLink size={13} />
                <span className="hidden sm:inline">Aperçu du site</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="px-4 py-7 sm:px-8 sm:py-9">
          <Outlet />
        </main>

        <footer className="border-t border-line px-4 py-6 text-center text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-muted sm:px-8">
          Union — {bundle?.sections.length || 0} sections sur votre mini-site
        </footer>
      </div>
    </div>
  );
}

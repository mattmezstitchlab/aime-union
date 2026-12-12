import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Briefcase,
  CalendarDays,
  ExternalLink,
  FileText,
  Grid2x2,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Presentation,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePro } from '../contexts/ProContext';
import { useSpaces } from '../contexts/SpacesContext';
import { getUniverse } from '../lib/universes';
import { Button, ErrorState, Spinner } from './ui';

const NAV = [
  { to: '/pro', label: 'Tableau de bord', icon: LayoutDashboard, end: true, weddingOnly: false },
  { to: '/pro/agenda', label: 'Agenda', icon: CalendarDays, weddingOnly: false },
  { to: '/pro/mariages', label: 'Mariages', icon: Briefcase, weddingOnly: true },
  { to: '/pro/demandes', label: 'Demandes', icon: Mail, weddingOnly: true },
  { to: '/pro/missions', label: 'Missions', icon: Users, weddingOnly: false },
  { to: '/pro/jour-j', label: 'Jour J', icon: Presentation, weddingOnly: true },
  { to: '/pro/documents', label: 'Documents', icon: FileText, weddingOnly: false },
  { to: '/pro/budget', label: 'Budget', icon: Wallet, weddingOnly: false },
  { to: '/pro/messages', label: 'Messages', icon: MessageSquare, weddingOnly: false },
  { to: '/pro/portfolio', label: 'Portfolio', icon: LayoutDashboard, weddingOnly: false },
  { to: '/pro/espaces', label: 'Espaces', icon: Grid2x2, weddingOnly: false },
  { to: '/pro/mini-site', label: 'Vitrine', icon: ExternalLink, weddingOnly: false },
  { to: '/pro/reglages', label: 'Réglages', icon: Settings, weddingOnly: false },
];

export default function ProLayout() {
  const { data, loading, error, refresh } = usePro();
  const { activeSpace } = useSpaces();
  const [aiOpen, setAiOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const universe = activeSpace?.universe || 'portefeuille';
  const hasWeddingLink = (data?.missions || []).length > 0;
  const universeConfig = getUniverse(universe);

  // Navigation contextuelle : l’atelier privé de l’univers actif.
  const workshopRoutes = (universeConfig.workshop || []).map((entry) => entry.route);
  const visibleNav = NAV.filter((item) => {
    if (workshopRoutes.includes(item.to)) return true;
    return !item.weddingOnly && (universe === 'mariage' || hasWeddingLink) && item.to === '/pro/jour-j';
  }).map((item) => {
    const entry = (universeConfig.workshop || []).find((workshop) => workshop.route === item.to);
    return entry ? { ...item, label: entry.label } : item;
  });

  const current = visibleNav.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  );

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <Spinner label="Ouverture de UNION PRO…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center bg-white p-6">
        <div className="w-full max-w-md">
          <ErrorState message={error} onRetry={refresh} />
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-5">
        <Link to="/pro" className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">
          Union <span className="text-muted">Pro</span>
        </Link>
        <div className="mt-5 border-t border-line pt-4">
          <p className="truncate text-[0.82rem] font-bold uppercase tracking-[-0.01em]">
            {data?.profile?.business_name || 'Espace professionnel'}
          </p>
          <p className="truncate text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted">
            {data?.profile?.category || 'Prestataire'}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-px overflow-y-auto px-3 py-4">
        <Link to="/plus" className="flex items-center gap-3 border border-line px-3 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] hover:bg-sand"><span aria-hidden="true">+</span> Studio ONE</Link>
        <Link to="/agenda-personnel" className="flex items-center gap-3 px-3 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] hover:bg-sand"><CalendarDays size={14} /> Agenda personnel</Link>
        {visibleNav.map((item) => {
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
          <p className="text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-muted">Missions actives</p>
          <p className="mt-1 text-[1.6rem] font-extrabold leading-none tracking-[-0.04em]">
            {(data?.missions || []).filter((mission) => ['invited', 'discussing', 'confirmed'].includes(mission.status))
              .length}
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
                <p className="text-[0.56rem] font-semibold uppercase tracking-[0.22em] text-muted">UNION PRO</p>
                <h1 className="text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
                  {current?.label || 'Tableau de bord'}
                </h1>
              </div>
            </div>
            <Link
              to="/studio"
              className="inline-flex h-9 items-center gap-2 border border-ink bg-ink px-3.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#242422]"
            >
              Espace mariés
            </Link>
          </div>
        </header>

        <main className="px-4 py-7 sm:px-8 sm:py-9">
          <Outlet />
        </main>

        <footer className="border-t border-line px-4 py-6 text-center text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-muted sm:px-8">
          UNION PRO — atelier des prestataires
        </footer>
      </div>
    </div>
  );
}

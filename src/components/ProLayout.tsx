import { useEffect, useMemo, useState, type ReactNode } from 'react';
import CapsuleBridge from './CapsuleBridge';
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

  const summary={title:activeSpace?.title||data?.profile?.business_name||'Atelier professionnel',subtitle:current?.label||'Tableau de bord',links:[{label:'Studio ONE',to:'/plus'},{label:'Agenda personnel',to:'/agenda-personnel'},...visibleNav.map(n=>({label:n.label,to:n.to})),{label:'Espace mariés',to:'/studio'}],metrics:[{label:'Missions actives',value:(data?.missions||[]).filter(m=>['invited','discussing','confirmed'].includes(m.status)).length}]};
  return <div className="min-h-screen bg-white"><CapsuleBridge summary={summary}/><main className="mx-auto w-full max-w-[1800px] px-4 py-7 sm:px-8 sm:py-9"><Outlet/></main><footer className="border-t border-line px-4 py-6 text-center text-xs text-muted">UNION PRO</footer></div>;
}

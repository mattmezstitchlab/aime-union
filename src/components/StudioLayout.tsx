import { useEffect, useMemo, useState, type ReactNode } from 'react';
import CapsuleBridge from './CapsuleBridge';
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
      <Link to="/mariage" className="ml-4 text-sm underline">Informations sur l’atelier</Link>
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

  const summary={title:wedding.title,subtitle:current?.label||'Tableau de bord',links:NAV.map(n=>({label:n.label,to:n.to})),metrics:[{label:'Jours restants',value:countdown.past?'—':countdown.days},{label:'Sections du site',value:bundle?.sections.length||0}],actions:[{label:'Copier le lien',run:()=>void copyLink(),disabled:!bundle?.publicEnabled||!wedding.published},{label:'Aperçu du site',run:()=>window.open('/site/'+encodeURIComponent(wedding.slug),'_blank','noopener,noreferrer')}]};
  return <div className="min-h-screen bg-white"><CapsuleBridge summary={summary}/><main className="mx-auto w-full max-w-[1800px] px-4 py-7 sm:px-8 sm:py-9"><Outlet/></main><footer className="border-t border-line px-4 py-6 text-center text-xs text-muted">UNION · Atelier mariage</footer></div>;
}

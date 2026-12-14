import PrivateMediaImage from '../../components/PrivateMediaImage';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ListChecks,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import { countdownParts, euro, formatDate, formatShortDate } from '../../lib/format';
import { Badge, Button, Card } from '../../components/ui';

const SHORTCUTS = [
  { to: '/studio/editeur', label: 'Composer le mini-site', icon: Sparkles, text: 'Textes, photos, thèmes.' },
  { to: '/studio/invites', label: 'Gérer les invités', icon: Users, text: 'RSVP et relances.' },
  { to: '/studio/plan-de-table', label: 'Placer les convives', icon: ClipboardList, text: 'Tables et capacités.' },
  { to: '/studio/planning', label: 'Écrire le programme', icon: CalendarDays, text: 'Déroulé de la journée.' },
  { to: '/studio/taches', label: 'Cocher la check-list', icon: ListChecks, text: 'Ce qu’il reste à faire.' },
  { to: '/studio/budget', label: 'Suivre le budget', icon: Wallet, text: 'Devis et dépenses.' },
  { to: '/studio/communication', label: 'Préparer les messages', icon: Send, text: 'Invitations et relances.' },
  { to: '/studio/messages', label: 'Lire les messages', icon: MessageSquare, text: 'Livre d’or et réponses.' },
];

export default function Dashboard() {
  const { bundle, wedding } = useStudio();
  if (!bundle || !wedding) return null;

  const { guests, tasks, budget, messages, schedule, tables } = bundle;
  const countdown = countdownParts(wedding.wedding_date);

  const accepted = guests.filter((g) => g.status === 'accepted');
  const declined = guests.filter((g) => g.status === 'declined');
  const pending = guests.filter((g) => g.status === 'pending');
  const people = accepted.reduce((sum, g) => sum + (g.party_size || 1), 0);

  const planned = budget.reduce((sum, item) => sum + Number(item.planned || 0), 0);
  const actual = budget.reduce((sum, item) => sum + Number(item.actual || 0), 0);
  const budgetPct = planned > 0 ? Math.min(100, Math.round((actual / planned) * 100)) : 0;

  const doneTasks = tasks.filter((t) => t.done).length;
  const taskPct = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;

  const total = Math.max(1, guests.length);
  const acceptedPct = Math.round((accepted.length / total) * 100);
  const declinedPct = Math.round((declined.length / total) * 100);

  const upcoming = tasks
    .filter((t) => !t.done)
    .sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'))
    .slice(0, 5);

  const meals = accepted.reduce<Record<string, number>>((acc, guest) => {
    const key = guest.meal || 'Sans préférence';
    acc[key] = (acc[key] || 0) + (guest.party_size || 1);
    return acc;
  }, {});

  return (
    <div className="space-y-10">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden border border-line"
      >
        <PrivateMediaImage
          src={wedding.hero_image || '/images/hero.jpg'}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,.55),rgba(8,8,8,.78))]" />
        <div className="gridlines gridlines-light" />
        <div className="grain" />

        <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge tone={wedding.published ? 'sage' : 'neutral'}>
                {wedding.published ? 'Site publié' : 'Brouillon'}
              </Badge>
              <Badge tone="neutral">{bundle.sections.filter((s) => s.enabled).length} sections en ligne</Badge>
            </div>
            <h2 className="text-[2.4rem] font-extrabold uppercase leading-[0.88] tracking-[-0.055em] text-white sm:text-[3.8rem]">
              {wedding.partner_a} <span className="text-white/40">&</span> {wedding.partner_b}
            </h2>
            <p className="mt-5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white/70">
              {formatDate(wedding.wedding_date)} · {wedding.venue}
              {wedding.city ? `, ${wedding.city}` : ''}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/studio/editeur">
                <Button size="sm" variant="light">
                  Éditer le mini-site
                </Button>
              </Link>
              <Link to={`/site/${wedding.slug}`} target="_blank">
                <Button variant="outline-light" size="sm">
                  Prévisualiser
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="border border-white/30 p-6 text-white backdrop-blur-[2px]">
              <p className="text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-white/60">
                {countdown.past ? 'Mariage passé' : 'Jours restants'}
              </p>
              <p className="mt-2 text-[3.6rem] font-extrabold leading-none tracking-[-0.06em]">
                {countdown.past ? '—' : countdown.days}
              </p>
              <p className="mt-3 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/70">
                {countdown.hours} h · {countdown.minutes} min
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      <section className="grid border-t border-line sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Invitations', value: String(guests.length), note: `${people} personnes confirmées`, pct: acceptedPct },
          { label: 'Acceptent', value: String(accepted.length), note: `${declined.length} déclinent · ${pending.length} en attente`, pct: acceptedPct },
          { label: 'Budget engagé', value: euro(actual), note: `sur ${euro(planned)} prévus`, pct: budgetPct },
          { label: 'Check-list', value: `${doneTasks}/${tasks.length}`, note: `${taskPct}% d’avancement`, pct: taskPct },
        ].map((item) => (
          <Card key={item.label} className="border-0 border-b border-r border-line px-5 py-6 last:border-r-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">{item.label}</p>
            <p className="mt-3 text-[2rem] font-extrabold leading-none tracking-[-0.045em]">{item.value}</p>
            <p className="mt-2 text-[0.78rem] text-muted">{item.note}</p>
            <div className="mt-5 h-[3px] w-full bg-sand">
              <div className="h-full bg-ink" style={{ width: `${item.pct}%` }} />
            </div>
          </Card>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-line p-6 sm:p-7">
          <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
            <h3 className="text-[1.15rem] font-extrabold uppercase tracking-[-0.03em]">Prochaines échéances</h3>
            <Link to="/studio/taches" className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted hover:text-ink">
              Tout voir
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              Aucune tâche en attente — bravo.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="h-3 w-3 shrink-0 border border-line" />
                    <span className="truncate text-[0.9rem]">{task.title}</span>
                  </div>
                  <span className="shrink-0 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-muted">
                    {task.due_date ? formatShortDate(task.due_date) : 'Sans date'}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-7 grid border-t border-line sm:grid-cols-3">
            <div className="border-b border-r border-line px-4 py-5 sm:border-b-0">
              <p className="text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-muted">Programme</p>
              <p className="mt-2 text-[1.5rem] font-extrabold leading-none tracking-[-0.04em]">{schedule.length}</p>
              <p className="mt-1 text-[0.76rem] text-muted">moments programmés</p>
            </div>
            <div className="border-b border-r border-line px-4 py-5 sm:border-b-0">
              <p className="text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-muted">Tables</p>
              <p className="mt-2 text-[1.5rem] font-extrabold leading-none tracking-[-0.04em]">{tables.length}</p>
              <p className="mt-1 text-[0.76rem] text-muted">tables prévues</p>
            </div>
            <div className="border-b border-line px-4 py-5">
              <p className="text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-muted">Messages</p>
              <p className="mt-2 text-[1.5rem] font-extrabold leading-none tracking-[-0.04em]">{messages.length}</p>
              <p className="mt-1 text-[0.76rem] text-muted">mots reçus</p>
            </div>
          </div>
        </Card>

        <Card className="border-line p-6 sm:p-7">
          <h3 className="mb-5 border-b border-line pb-4 text-[1.15rem] font-extrabold uppercase tracking-[-0.03em]">
            Menus des convives
          </h3>
          {Object.keys(meals).length === 0 ? (
            <p className="text-sm text-muted">
              Les choix de menu apparaîtront dès les premières réponses.
            </p>
          ) : (
            <ul className="space-y-4">
              {Object.entries(meals)
                .sort((a, b) => b[1] - a[1])
                .map(([meal, count]) => {
                  const max = Math.max(...Object.values(meals));
                  return (
                    <li key={meal}>
                      <div className="mb-2 flex items-center justify-between text-[0.85rem]">
                        <span className="font-medium">{meal}</span>
                        <span className="text-muted">{count}</span>
                      </div>
                      <div className="h-[3px] w-full bg-sand">
                        <div className="h-full bg-ink" style={{ width: `${(count / max) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
            </ul>
          )}

          <div className="mt-7 border-t border-line pt-5">
            <h4 className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-muted">
              Dernier message
            </h4>
            {messages.length > 0 ? (
              <div className="mt-3 flex gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center border border-ink text-[0.85rem] font-bold uppercase">
                  {messages[0].author.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-[0.85rem] font-semibold">{messages[0].author}</p>
                  <p className="mt-1 line-clamp-3 text-[0.82rem] leading-relaxed text-muted">{messages[0].body}</p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">Aucun message pour l’instant.</p>
            )}
          </div>
        </Card>
      </section>

      <section>
        <h3 className="mb-4 border-t border-line pt-5 text-[1.35rem] font-extrabold uppercase tracking-[-0.03em]">
          Vos ateliers
        </h3>
        <div className="grid border-t border-line sm:grid-cols-2 xl:grid-cols-4">
          {SHORTCUTS.map((shortcut) => {
            const Icon = shortcut.icon;
            return (
              <Link
                key={shortcut.to}
                to={shortcut.to}
                className="group flex flex-col justify-between gap-6 border-b border-r border-line px-5 py-6 transition-colors hover:bg-sand"
              >
                <div>
                  <Icon size={17} strokeWidth={1.6} />
                  <p className="mt-4 text-[0.92rem] font-bold uppercase tracking-[-0.01em]">{shortcut.label}</p>
                  <p className="mt-1.5 text-[0.78rem] text-muted">{shortcut.text}</p>
                </div>
                <ArrowRight size={14} className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-ink" />
              </Link>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4 border border-line px-6 py-5">
        <CheckCircle2 size={17} />
        <p className="flex-1 text-[0.78rem] text-ink2">
          Votre lien d’invitation :{' '}
          <span className="text-ink">
            {typeof window !== 'undefined' ? window.location.origin : ''}/site/{wedding.slug}
          </span>
        </p>
        <Link to="/studio/communication">
          <Button variant="outline" size="sm" icon={<Mail size={13} />}>
            Préparer les messages
          </Button>
        </Link>
      </div>
    </div>
  );
}

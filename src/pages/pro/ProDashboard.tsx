import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CalendarClock, CheckCircle2, Mail } from 'lucide-react';
import { usePro } from '../../contexts/ProContext';
import { categoryLabel, MISSION_STATUSES } from '../../lib/pro';
import { formatDate } from '../../lib/format';
import { Badge, Card } from '../../components/ui';

export default function ProDashboard() {
  const { data } = usePro();

  const weddingById = useMemo(() => {
    const list = data?.weddings ?? [];
    const map = new Map<number, (typeof list)[number]>();
    list.forEach((wedding) => map.set(wedding.id, wedding));
    return map;
  }, [data]);

  if (!data) return null;

  const active = data.missions.filter((mission) => ['invited', 'discussing', 'confirmed'].includes(mission.status));
  const confirmed = data.missions.filter((mission) => mission.status === 'confirmed');
  const needsAction = data.missions.filter((mission) => mission.status === 'invited');

  return (
    <div className="space-y-8">
      <section className="grid border-t border-line sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Mariages', value: data.weddings.length },
          { label: 'Missions actives', value: active.length },
          { label: 'Confirmées', value: confirmed.length },
          { label: 'Demandes', value: data.requests.length },
        ].map((item) => (
          <div key={item.label} className="border-b border-r border-line px-5 py-5 last:border-r-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">{item.label}</p>
            <p className="mt-2.5 text-[1.9rem] font-extrabold leading-none tracking-[-0.045em]">{item.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
            <h2 className="text-[1.15rem] font-extrabold uppercase tracking-[-0.03em]">Prochaines missions</h2>
            <Link to="/pro/missions" className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted hover:text-ink">
              Tout voir
            </Link>
          </div>
          {active.length === 0 ? (
            <p className="text-[0.88rem] text-muted">Aucune mission en cours.</p>
          ) : (
            <ul className="divide-y divide-line">
              {active.slice(0, 6).map((mission) => {
                const wedding = weddingById.get(mission.wedding_id);
                const status = MISSION_STATUSES.find((item) => item.id === mission.status);
                return (
                  <li key={mission.id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-[0.92rem] font-semibold">{mission.title}</p>
                      <p className="truncate text-[0.75rem] text-muted">
                        {wedding?.title} · {formatDate(wedding?.wedding_date)} · {categoryLabel(mission.category)}
                      </p>
                    </div>
                    <Badge tone={mission.status === 'confirmed' ? 'sage' : 'neutral'}>{status?.label}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="mb-5 border-b border-line pb-4 text-[1.15rem] font-extrabold uppercase tracking-[-0.03em]">
            À traiter
          </h2>
          <ul className="space-y-3">
            <li className="flex items-center justify-between border-b border-line pb-3">
              <span className="flex items-center gap-2 text-[0.88rem]">
                <Mail size={14} /> Demandes d’invitation
              </span>
              <span className="text-[1.1rem] font-extrabold">{data.requests.length}</span>
            </li>
            <li className="flex items-center justify-between border-b border-line pb-3">
              <span className="flex items-center gap-2 text-[0.88rem]">
                <CheckCircle2 size={14} /> Missions à confirmer
              </span>
              <span className="text-[1.1rem] font-extrabold">{needsAction.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[0.88rem]">
                <CalendarClock size={14} /> Mariages à venir
              </span>
              <span className="text-[1.1rem] font-extrabold">{data.weddings.length}</span>
            </li>
          </ul>

          <div className="mt-6 grid gap-2">
            <Link to="/pro/missions">
              <div className="flex items-center justify-between border border-line px-4 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-sand">
                Traiter mes missions <ArrowRight size={14} />
              </div>
            </Link>
            <Link to="/pro/mini-site">
              <div className="flex items-center justify-between border border-line px-4 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-sand">
                Mon mini-site professionnel <ArrowRight size={14} />
              </div>
            </Link>
          </div>
        </Card>
      </section>

      <Card className="p-6">
        <h2 className="mb-5 border-b border-line pb-4 text-[1.15rem] font-extrabold uppercase tracking-[-0.03em]">
          Mes mariages
        </h2>
        {data.weddings.length === 0 ? (
          <p className="text-[0.88rem] text-muted">
            Aucun mariage pour le moment. Les invitations des mariés arrivent dans « Demandes ».
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.weddings.map((wedding) => (
              <div key={wedding.id} className="border border-line p-5">
                <Briefcase size={16} className="text-muted" />
                <p className="mt-4 text-[1.05rem] font-bold uppercase tracking-[-0.02em]">{wedding.title}</p>
                <p className="mt-1 text-[0.78rem] text-muted">
                  {formatDate(wedding.wedding_date)} · {wedding.venue}
                </p>
                <Link
                  to="/pro/jour-j"
                  className="mt-4 inline-block text-[0.64rem] font-semibold uppercase tracking-[0.16em] underline underline-offset-4"
                >
                  Conducteur du Jour J
                </Link>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

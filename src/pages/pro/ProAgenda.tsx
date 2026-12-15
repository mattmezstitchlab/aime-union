import { useMemo } from 'react';
import { usePro } from '../../contexts/ProContext';
import { categoryLabel } from '../../lib/pro';
import { formatDate } from '../../lib/format';
import { Badge, Card } from '../../components/ui';

export default function ProAgenda() {
  const { data } = usePro();

  const rows = useMemo(() => {
    const weddings = data?.weddings ?? [];
    const missions = data?.missions ?? [];
    const weddingById = new Map(weddings.map((wedding) => [wedding.id, wedding]));
    return missions
      .map((mission) => ({ mission, wedding: weddingById.get(mission.wedding_id) }))
      .sort((a, b) => {
        const dateA = a.wedding?.wedding_date || '9999';
        const dateB = b.wedding?.wedding_date || '9999';
        if (dateA !== dateB) return dateA.localeCompare(dateB);
        return (a.mission.starts_at || '').localeCompare(b.mission.starts_at || '');
      });
  }, [data]);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Agenda</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Mes rendez-vous
        </h2>
      </div>

      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <p className="px-6 py-14 text-center text-[0.88rem] text-muted">Aucune mission planifiée.</p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map(({ mission, wedding }) => (
              <li key={mission.id} className="grid gap-3 px-5 py-4 lg:grid-cols-[160px_1fr_140px]">
                <div>
                  <p className="text-[0.8rem] font-bold uppercase tracking-[-0.01em]">{formatDate(wedding?.wedding_date)}</p>
                  <p className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                    {mission.starts_at ? `${mission.starts_at}${mission.ends_at ? ` → ${mission.ends_at}` : ''}` : 'Horaire à définir'}
                  </p>
                </div>
                <div>
                  <p className="text-[0.95rem] font-semibold">{mission.title}</p>
                  <p className="text-[0.78rem] text-muted">
                    {wedding?.title} · {categoryLabel(mission.category)}
                    {mission.location ? ` · ${mission.location}` : ''}
                  </p>
                </div>
                <div className="lg:text-right">
                  <Badge tone={mission.status === 'confirmed' ? 'sage' : 'neutral'}>{mission.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

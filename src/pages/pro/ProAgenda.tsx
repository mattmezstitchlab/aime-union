import { useMemo } from 'react';
import { usePro } from '../../contexts/ProContext';
import { categoryLabel } from '../../lib/pro';
import { formatDate } from '../../lib/format';
import { Badge, Card } from '../../components/ui';
import {TimeRow} from '../../components/TimeRow';

export default function ProAgenda() {
  const { data } = usePro();
  const rows = useMemo(() => {
    if (!data) return [];
    const weddingById = new Map(data.weddings.map((wedding) => [wedding.id, wedding]));
    return data.missions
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
          <div className="union-time-list px-4 sm:px-6">
            {rows.map(({mission,wedding})=><TimeRow key={mission.id} date={formatDate(wedding?.wedding_date)} time={mission.starts_at} end={mission.ends_at} title={mission.title} category={[wedding?.title,categoryLabel(mission.category)].filter(Boolean).join(' · ')} location={mission.location} actions={<Badge tone={mission.status==='confirmed'?'sage':'neutral'}>{mission.status}</Badge>}/>)}
          </div>
        )}
      </Card>
    </div>
  );
}

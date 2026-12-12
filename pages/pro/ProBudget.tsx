import { usePro } from '../../contexts/ProContext';
import { euro } from '../../lib/format';
import { Card } from '../../components/ui';

export default function ProBudget() {
  const { data } = usePro();
  if (!data) return null;

  const rows = data.missions.map((mission) => ({
    mission,
    wedding: data.weddings.find((wedding) => wedding.id === mission.wedding_id),
  }));
  const total = rows.reduce((sum, row) => sum + Number(row.mission.fee || 0), 0);
  const settled = rows
    .filter((row) => row.mission.status === 'done')
    .reduce((sum, row) => sum + Number(row.mission.fee || 0), 0);
  const pending = total - settled;

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Budget</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Mon suivi d’honoraires
        </h2>
        <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
          Uniquement vos honoraires : les tarifs, factures et règlements des autres professionnels ne
          vous sont jamais communiqués.
        </p>
      </div>

      <section className="grid border-t border-line sm:grid-cols-3">
        {[
          { label: 'Total de mes missions', value: euro(total) },
          { label: ' Missions terminées', value: euro(settled) },
          { label: 'En attente de règlement', value: euro(pending) },
        ].map((item) => (
          <div key={item.label} className="border-b border-r border-line px-5 py-5 last:border-r-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">{item.label}</p>
            <p className="mt-2.5 text-[1.9rem] font-extrabold leading-none tracking-[-0.045em]">{item.value}</p>
          </div>
        ))}
      </section>

      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <p className="px-6 py-14 text-center text-[0.88rem] text-muted">Aucune mission chiffrée.</p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map(({ mission, wedding }) => (
              <li key={mission.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-[0.92rem] font-semibold">{mission.title}</p>
                  <p className="text-[0.74rem] uppercase tracking-[0.12em] text-muted">{wedding?.title}</p>
                </div>
                <div className="flex items-center gap-5">
                  <span className="text-[1rem] font-bold">{euro(mission.fee)}</span>
                  <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted">
                    {mission.status === 'done' ? 'Terminé' : mission.status === 'confirmed' ? 'Confirmé' : 'À finaliser'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

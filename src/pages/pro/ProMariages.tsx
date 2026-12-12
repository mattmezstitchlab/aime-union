import { usePro } from '../../contexts/ProContext';
import { formatDate } from '../../lib/format';
import { Card } from '../../components/ui';

export default function ProMariages() {
  const { data } = usePro();
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Mariages</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Les couples que j’accompagne
        </h2>
      </div>

      {data.weddings.length === 0 ? (
        <Card className="px-6 py-14 text-center text-[0.88rem] text-muted">
          Aucun mariage pour le moment.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.weddings.map((wedding) => {
            const missions = data.missions.filter((mission) => mission.wedding_id === wedding.id);
            return (
              <Card key={wedding.id} className="p-6">
                <div className="flex items-start justify-between">
                  <p className="index-tag">{`[${String(missions.length).padStart(2, '0')}]`}</p>
                  <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted">
                    {wedding.published ? 'Site publié' : 'Brouillon'}
                  </span>
                </div>
                <h3 className="mt-5 text-[1.3rem] font-bold uppercase tracking-[-0.03em]">{wedding.title}</h3>
                <p className="mt-2 text-[0.85rem] text-muted">
                  {formatDate(wedding.wedding_date)}
                  <br />
                  {wedding.venue} {wedding.city ? `· ${wedding.city}` : ''}
                </p>
                <ul className="mt-5 space-y-1.5 border-t border-line pt-4">
                  {missions.map((mission) => (
                    <li key={mission.id} className="text-[0.82rem]">
                      {mission.title}
                    </li>
                  ))}
                  {missions.length === 0 && <li className="text-[0.82rem] text-muted">Aucune mission.</li>}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

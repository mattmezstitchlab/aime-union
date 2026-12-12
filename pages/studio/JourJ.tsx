import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import { useStudio } from '../../contexts/StudioContext';
import type { WeddingSpace } from '../../lib/pro';
import JourJConductor from '../../components/JourJConductor';
import { Card, ErrorState, Spinner } from '../../components/ui';

export default function JourJ() {
  const { wedding } = useStudio();
  const [space, setSpace] = useState<WeddingSpace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!wedding) return;
    try {
      setLoading(true);
      setError(null);
      const payload = await apiGet<WeddingSpace>(`/api/wedding-space?wedding=${wedding.slug}`);
      setSpace(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, [wedding]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner label="Chargement du conducteur…" />;
  if (error || !space) return <ErrorState message={error || 'Conducteur indisponible.'} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Jour J</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Conducteur partagé
        </h2>
        <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
          Le déroulé minute par minute, les missions rattachées à chaque moment, les lieux et les
          instructions. Les horaires privés et les informations non publiées ne sont jamais visibles des
          invités.
        </p>
      </div>

      <Card className="p-5 sm:p-7">
        <JourJConductor space={space} />
      </Card>
    </div>
  );
}

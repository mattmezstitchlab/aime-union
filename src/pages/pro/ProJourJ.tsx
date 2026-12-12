import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import { usePro } from '../../contexts/ProContext';
import type { WeddingSpace } from '../../lib/pro';
import JourJConductor from '../../components/JourJConductor';
import { Card, ErrorState, Select, Spinner } from '../../components/ui';

export default function ProJourJ() {
  const { data } = usePro();
  const [slug, setSlug] = useState('');
  const [space, setSpace] = useState<WeddingSpace | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!data || data.weddings.length === 0) return;
    if (!slug) setSlug(data.weddings[0].slug);
  }, [data, slug]);

  const load = useCallback(async () => {
    if (!slug) return;
    try {
      setLoading(true);
      setError(null);
      const payload = await apiGet<WeddingSpace>(`/api/wedding-space?wedding=${slug}`);
      setSpace(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Jour J</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Mon conducteur
        </h2>
        <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
          Vos moments, vos lieux, vos instructions. Les informations non partagées avec vous ne sont pas
          visibles.
        </p>
      </div>

      {data.weddings.length > 1 && (
        <div className="max-w-sm">
          <Select value={slug} onChange={(e) => setSlug(e.target.value)}>
            {data.weddings.map((wedding) => (
              <option key={wedding.id} value={wedding.slug}>
                {wedding.title}
              </option>
            ))}
          </Select>
        </div>
      )}

      {loading && <Spinner label="Chargement…" />}
      {error && <ErrorState message={error} onRetry={load} />}
      {space && !loading && (
        <Card className="p-5 sm:p-7">
          <JourJConductor space={space} compact />
        </Card>
      )}
    </div>
  );
}

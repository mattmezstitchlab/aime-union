import { usePro } from '../../contexts/ProContext';
import { FileText } from 'lucide-react';
import { Card } from '../../components/ui';

export default function ProDocuments() {
  const { data } = usePro();
  if (!data) return null;

  const weddingById = new Map(data.weddings.map((wedding) => [wedding.id, wedding]));

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Documents</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Ce qui m’est partagé
        </h2>
        <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
          Seuls les documents explicitement partagés avec vous apparaissent ici. Les contrats et pièces
          internes des autres professionnels ne sont jamais visibles.
        </p>
      </div>

      {data.documents.length === 0 ? (
        <Card className="px-6 py-14 text-center text-[0.88rem] text-muted">Aucun document partagé.</Card>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line">
            {data.documents.map((document) => {
              const wedding = weddingById.get(document.wedding_id);
              return (
                <li key={document.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <FileText size={16} className="text-muted" />
                    <div>
                      <p className="text-[0.92rem] font-semibold">{document.title}</p>
                      <p className="text-[0.74rem] uppercase tracking-[0.12em] text-muted">
                        {wedding?.title} · {document.kind}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted">
                      {document.visibility === 'provider' ? 'Partagé avec les prestataires' : document.visibility}
                    </span>
                    {document.url && (
                      <a
                        href={document.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] underline underline-offset-4"
                      >
                        Ouvrir
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}

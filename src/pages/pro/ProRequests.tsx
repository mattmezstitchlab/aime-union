import { Check, X } from 'lucide-react';
import { usePro } from '../../contexts/ProContext';
import { categoryLabel } from '../../lib/pro';
import { formatDate } from '../../lib/format';
import { Button, Card } from '../../components/ui';

export default function ProRequests() {
  const { data, acceptInvite, declineInvite } = usePro();
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Demandes</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Invitations reçues
        </h2>
        <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
          Chaque invitation est personnelle et limitée à un mariage. En l’acceptant, vous rejoignez
          l’équipe de ce couple et accédez à vos seules missions.
        </p>
      </div>

      {data.requests.length === 0 ? (
        <Card className="px-6 py-14 text-center text-[0.88rem] text-muted">
          Aucune demande en attente.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.requests.map((request) => (
            <Card key={request.id} className="p-6">
              <p className="index-tag mb-3">{formatDate(request.created_at)}</p>
              <h3 className="text-[1.2rem] font-bold uppercase tracking-[-0.03em]">{request.name}</h3>
              <p className="mt-1 text-[0.82rem] text-muted">
                {request.company ? `${request.company} · ` : ''}
                {categoryLabel(request.provider_category)}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => acceptInvite(request.invite_token)} icon={<Check size={13} />}>
                  Accepter
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => declineInvite(request.invite_token)}
                  icon={<X size={13} />}
                >
                  Refuser
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

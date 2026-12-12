import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ShieldCheck, X } from 'lucide-react';
import { usePro } from '../contexts/ProContext';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card } from '../components/ui';

export default function Join() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { user, loading: authLoading } = useAuth();
  const { acceptInvite, declineInvite, loading } = usePro();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<string | null>(null);

  const accept = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await acceptInvite(token);
      setAccepted(result.wedding?.title || 'ce mariage');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Acceptation impossible.');
    } finally {
      setBusy(false);
    }
  };

  const decline = async () => {
    setBusy(true);
    setError(null);
    try {
      await declineInvite(token);
      navigate('/pro');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-white px-5 py-16">
      <div className="w-full max-w-lg">
        <p className="mb-8 text-[1rem] font-extrabold uppercase tracking-[-0.03em]">Union</p>

        <Card className="p-7 sm:p-9">
          <p className="index-tag mb-4">[INVITATION]</p>
          <h1 className="text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
            Rejoindre l’équipe de mariage
          </h1>

          {accepted ? (
            <div className="mt-6">
              <p className="flex items-center gap-2 text-[0.9rem]">
                <Check size={15} /> Vous avez rejoint « {accepted} ».
              </p>
              <p className="mt-3 text-[0.88rem] leading-relaxed text-muted">
                Vos missions, horaires, lieux et documents sont disponibles dans votre espace UNION PRO.
              </p>
              <Link to="/pro" className="mt-6 inline-block">
                <Button>Ouvrir UNION PRO</Button>
              </Link>
            </div>
          ) : !user ? (
            <div className="mt-6 space-y-4">
              <p className="text-[0.92rem] leading-relaxed text-muted">
                Cette invitation est personnelle et sécurisée. Connectez-vous (ou créez un compte) pour
                l’accepter : vous retrouverez vos missions dans l’espace professionnel.
              </p>
              {error && <p className="border border-ink px-4 py-3 text-[0.84rem]">{error}</p>}
              <Link to={`/connexion?next=${encodeURIComponent(`/rejoindre?token=${token}`)}`}>
                <Button className="w-full">Se connecter pour accepter</Button>
              </Link>
              <p className="text-center text-[0.76rem] text-muted">
                Pas encore de compte ? La connexion propose aussi l’inscription.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="flex items-start gap-2 text-[0.9rem] leading-relaxed text-muted">
                <ShieldCheck size={16} className="mt-0.5 shrink-0" />
                Vous êtes connecté. En acceptant, vous rejoignez l’équipe de ce mariage et accédez à vos
                missions uniquement — jamais aux contrats, factures ou données des autres
                professionnels.
              </p>
              {error && <p className="border border-ink px-4 py-3 text-[0.84rem]">{error}</p>}
              <div className="flex flex-wrap gap-2">
                <Button onClick={accept} loading={busy || loading}>
                  Accepter l’invitation
                </Button>
                <Button variant="outline" onClick={decline} disabled={busy} icon={<X size={14} />}>
                  Refuser
                </Button>
              </div>
            </div>
          )}

          {!authLoading && !token && (
            <p className="mt-6 border border-dashed border-line px-4 py-3 text-[0.82rem] text-muted">
              Aucun jeton d’invitation dans le lien. Demandez un nouveau lien aux mariés.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react';
import { usePro } from '../../contexts/ProContext';
import { categoryLabel, MISSION_STATUSES, PREPARATION_STATES } from '../../lib/pro';
import { formatDate } from '../../lib/format';
import { Badge, Button, Card, Field, Input, Modal, Select, Textarea, useToast } from '../../components/ui';

export default function ProMissions() {
  const { data, updateMission } = usePro();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);
  const [issue, setIssue] = useState('');
  const [proposal, setProposal] = useState('');
  const [proposalValue, setProposalValue] = useState('');
  const [busy, setBusy] = useState(false);

  if (!data) return null;

  const weddingById = new Map(data.weddings.map((wedding) => [wedding.id, wedding]));

  const openIssue = (id: number) => {
    setCurrent(id);
    setIssue('');
    setProposal('');
    setProposalValue('');
    setOpen(true);
  };

  const sendIssue = async () => {
    if (!issue.trim()) return;
    setBusy(true);
    try {
      await updateMission(current as number, { issue: issue.trim() });
      toast('Difficulté signalée aux mariés.');
      setOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Envoi impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const sendProposal = async () => {
    if (!proposal.trim() || !proposalValue.trim()) return;
    setBusy(true);
    try {
      await updateMission(current as number, {
        proposal: { field: proposal.trim(), value: proposalValue.trim(), label: proposal.trim() },
      });
      toast('Proposition transmise — validation des mariés attendue.');
      setOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Envoi impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Missions</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Mes prestations
        </h2>
      </div>

      {data.missions.length === 0 ? (
        <Card className="px-6 py-14 text-center text-[0.88rem] text-muted">Aucune mission pour le moment.</Card>
      ) : (
        <div className="space-y-4">
          {data.missions.map((mission) => {
            const wedding = weddingById.get(mission.wedding_id);
            const status = MISSION_STATUSES.find((item) => item.id === mission.status);
            return (
              <Card key={mission.id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="index-tag mb-2">{categoryLabel(mission.category)}</p>
                    <h3 className="text-[1.25rem] font-bold uppercase tracking-[-0.03em]">{mission.title}</h3>
                    <p className="mt-1 text-[0.85rem] text-muted">
                      {wedding?.title} · {formatDate(wedding?.wedding_date)}
                      {mission.location ? ` · ${mission.location}` : ''}
                    </p>
                    {mission.description && (
                      <p className="mt-3 max-w-2xl text-[0.88rem] leading-relaxed text-muted">{mission.description}</p>
                    )}
                  </div>
                  <Badge tone={mission.status === 'confirmed' ? 'sage' : 'neutral'}>{status?.label}</Badge>
                </div>

                <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-muted">Préparation</p>
                    <Select
                      value={mission.state?.preparation || 'not_started'}
                      onChange={(e) => updateMission(mission.id, { preparation: e.target.value })}
                      className="!h-9 !py-1 mt-1.5 text-[0.8rem]"
                    >
                      {PREPARATION_STATES.map((state) => (
                        <option key={state.id} value={state.id}>
                          {state.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      size="sm"
                      onClick={() => updateMission(mission.id, { status: 'confirmed' })}
                      icon={<CheckCircle2 size={13} />}
                    >
                      Confirmer la mission
                    </Button>
                  </div>
                  <div className="flex items-end justify-start sm:justify-end">
                    <Button size="sm" variant="outline" onClick={() => openIssue(mission.id)} icon={<AlertTriangle size={13} />}>
                      Signaler / proposer
                    </Button>
                  </div>
                </div>

                {mission.state?.issue && (
                  <p className="mt-4 border border-line px-4 py-3 text-[0.84rem]">
                    <strong>Difficulté signalée :</strong> {mission.state.issue}
                  </p>
                )}
                {mission.state?.proposal && (
                  <p className="mt-3 border border-line px-4 py-3 text-[0.84rem]">
                    <strong>Proposition :</strong> {mission.state.proposal.label} → {mission.state.proposal.value}
                    <span className="ml-2 text-muted">(en attente de validation)</span>
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Signaler une difficulté / proposer une modification">
        <div className="space-y-5">
          <Field label="Difficulté rencontrée">
            <Textarea
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              rows={3}
              placeholder="Écran de projection en panne, matériel manquant…"
            />
          </Field>
          <Button size="sm" onClick={sendIssue} loading={busy} icon={<AlertTriangle size={13} />}>
            Envoyer la difficulté
          </Button>

          <div className="border-t border-line pt-5">
            <Field label="Proposition (objet)">
              <Input
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
                placeholder="Horaire de la cérémonie"
              />
            </Field>
            <Field label="Nouvelle valeur" className="mt-4">
              <Input value={proposalValue} onChange={(e) => setProposalValue(e.target.value)} placeholder="16 h 30" />
            </Field>
            <p className="mt-2 text-[0.76rem] text-muted">
              Les informations contractuelles ne changent qu’avec l’accord des parties concernées.
            </p>
            <Button
              size="sm"
              className="mt-3"
              onClick={sendProposal}
              loading={busy}
              icon={<MessageSquare size={13} />}
            >
              Transmettre la proposition
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

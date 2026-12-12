import { useMemo, useState } from 'react';
import { apiSend } from '../../lib/api';
import { usePro } from '../../contexts/ProContext';
import { formatDateTime } from '../../lib/format';
import { Button, Card, Field, Select, Textarea, useToast } from '../../components/ui';

export default function ProMessages() {
  const { data, refresh } = usePro();
  const { toast } = useToast();
  const [body, setBody] = useState('');
  const [wedding, setWedding] = useState('');
  const [sending, setSending] = useState(false);

  const slugById = useMemo(() => {
    const map = new Map<number, string>();
    (data?.weddings || []).forEach((item) => map.set(item.id, item.slug));
    return map;
  }, [data?.weddings]);

  if (!data) return null;

  const send = async () => {
    if (!body.trim() || !wedding) return;
    setSending(true);
    try {
      await apiSend('/api/wedding-space', 'POST', { action: 'message', wedding, body: body.trim() });
      setBody('');
      await refresh();
      toast('Message envoyé à l’équipe.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Envoi impossible.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Messages</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Échanges avec les équipes
        </h2>
      </div>

      <Card className="p-6">
        {data.messages.length === 0 ? (
          <p className="text-[0.88rem] text-muted">Aucun message pour le moment.</p>
        ) : (
          <ul className="space-y-4">
            {data.messages.map((message) => (
              <li key={message.id} className="border-b border-line pb-4 last:border-b-0">
                <p className="text-[0.92rem] leading-relaxed">{message.body}</p>
                <p className="mt-1.5 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                  {formatDateTime(message.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7 border-t border-line pt-6">
          <Field label="Mariage">
            <Select value={wedding} onChange={(e) => setWedding(e.target.value)}>
              <option value="">Choisir…</option>
              {data.weddings.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Message" className="mt-4">
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder="Bonjour, nous confirmons le créneau…" />
          </Field>
          <Button className="mt-4" onClick={send} loading={sending}>
            Envoyer
          </Button>
        </div>
      </Card>

      <p className="text-[0.72rem] text-muted">Identifiant du message conservé côté serveur : {Object.keys(slugById).length} espace(s) lié(s).</p>
    </div>
  );
}

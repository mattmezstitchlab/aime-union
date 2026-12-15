import { useMemo, useState } from 'react';
import { Mail, MessageSquare, Trash2 } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import { formatDateTime } from '../../lib/format';
import { Button, Card, EmptyState, Input, useToast } from '../../components/ui';

export default function Messages() {
  const { bundle, deleteResource } = useStudio();
  const { toast } = useToast();
  const [search, setSearch] = useState('');

  const messages = bundle?.messages ?? [];
  const guests = bundle?.guests ?? [];

  const filtered = useMemo(() => {
    const list = bundle?.messages ?? [];
    const term = search.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (message) =>
        message.author.toLowerCase().includes(term) || message.body.toLowerCase().includes(term),
    );
  }, [bundle, search]);

  const rsvpMessages = guests.filter((guest) => guest.message);

  const remove = async (id: number) => {
    try {
      await deleteResource('messages', id);
      toast('Message supprimé.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Mots du livre d’or', value: messages.length },
          { label: 'Messages via le RSVP', value: rsvpMessages.length },
          { label: 'Convives avec un mot', value: new Set(rsvpMessages.map((g) => g.email)).size },
        ].map((item) => (
          <Card key={item.label} className="px-5 py-4">
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted">{item.label}</p>
            <p className="mt-2 font-display text-[1.9rem] leading-none">{item.value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher dans les messages…"
        />
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<MessageSquare size={26} />}
          title="Aucun message pour le moment"
          description="Les mots laissés sur le livre d’or et les messages envoyés via le formulaire RSVP arrivent ici."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((message) => (
            <Card key={message.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center border border-ink text-[0.85rem] font-bold uppercase">
                    {message.author.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-[0.92rem]">{message.author}</p>
                    <p className="text-[0.72rem] text-muted">{formatDateTime(message.created_at)}</p>
                  </div>
                </div>
                <button
                  onClick={() => remove(message.id)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                  title="Supprimer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-[0.88rem] leading-relaxed text-ink2">{message.body}</p>
              {message.email && (
                <a
                  href={`mailto:${message.email}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-[0.78rem] text-clay hover:underline"
                >
                  <Mail size={12} /> {message.email}
                </a>
              )}
            </Card>
          ))}
        </div>
      )}

      <div className="rounded-none border border-line bg-white px-6 py-5">
        <p className="text-[0.85rem] text-ink2">
          Les messages reçus via le RSVP sont rattachés à chaque fiche invité : retrouvez-les dans
          l’onglet Invités, colonne « Message reçu ».
        </p>
        <Button variant="outline" size="sm" className="mt-3">
          Ouvrir la liste des invités
        </Button>
      </div>
    </div>
  );
}

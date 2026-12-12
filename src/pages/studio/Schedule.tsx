import { useState } from 'react';
import { CalendarDays, Clock, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import type { ScheduleItem } from '../../lib/types';
import { Button, Card, Field, Input, Modal, Select, Textarea, useToast } from '../../components/ui';

const EMPTY = {
  start_time: '15:00',
  end_time: '',
  title: '',
  description: '',
  location: '',
  category: 'Cérémonie',
};

export default function Schedule() {
  const { bundle, createResource, updateResource, deleteResource } = useStudio();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!bundle) return null;
  const { schedule } = bundle;

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setError(null);
    setOpen(true);
  };

  const openEdit = (item: ScheduleItem) => {
    setEditing(item);
    setForm({
      start_time: item.start_time,
      end_time: item.end_time || '',
      title: item.title,
      description: item.description || '',
      location: item.location || '',
      category: item.category || 'Autre',
    });
    setError(null);
    setOpen(true);
  };

  const submit = async () => {
    if (!form.title.trim()) {
      setError('Donnez un titre au moment de la journée.');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, sort_order: editing ? editing.sort_order : schedule.length + 1 };
      if (editing) {
        await updateResource('schedule', editing.id, payload);
        toast('Moment mis à jour.');
      } else {
        await createResource('schedule', payload);
        toast('Moment ajouté au programme.');
      }
      setOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: ScheduleItem) => {
    try {
      await deleteResource('schedule', item.id);
      toast('Moment supprimé.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[0.9rem] leading-relaxed text-muted">
          Ce programme est affiché sur le mini-site (section « Le déroulé de la journée ») et peut être
          repris tel quel dans vos e-mails d’invitation.
        </p>
        <Button size="sm" onClick={openCreate} icon={<Plus size={14} />}>
          Ajouter un moment
        </Button>
      </div>

      <Card className="overflow-hidden">
        {schedule.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <CalendarDays size={26} className="mb-4 text-clay" />
            <p className="font-display text-[1.4rem]">Le programme est vide</p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Ajoutez la cérémonie, le cocktail, le dîner, la danse : vos invités sauront exactement
              quand arriver.
            </p>
            <Button className="mt-5" size="sm" onClick={openCreate} icon={<Plus size={14} />}>
              Ajouter le premier moment
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {schedule.map((item) => (
              <li key={item.id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center">
                <div className="flex w-32 shrink-0 items-center gap-2">
                  <Clock size={15} className="text-clay" />
                  <span className="font-display text-[1.3rem]">{item.start_time}</span>
                  {item.end_time && <span className="text-[0.75rem] text-muted">→ {item.end_time}</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[1rem]">{item.title}</p>
                    {item.category && (
                      <span className="border border-line px-2.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-ink2">
                        {item.category}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="mt-1 text-[0.86rem] leading-relaxed text-muted">{item.description}</p>
                  )}
                  {item.location && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-[0.78rem] text-muted">
                      <MapPin size={12} /> {item.location}
                    </p>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(item)}
                    className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-sand hover:text-ink"
                    title="Modifier"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => remove(item)}
                    className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                    title="Supprimer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Modifier le moment' : 'Nouveau moment'}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Heure de début">
            <Input
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              placeholder="15:00"
            />
          </Field>
          <Field label="Heure de fin">
            <Input
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              placeholder="16:30"
            />
          </Field>
          <Field label="Titre" error={error} className="sm:col-span-2">
            <Input
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setError(null);
              }}
              placeholder="Cérémonie civile"
            />
          </Field>
          <Field label="Catégorie">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {['Cérémonie', 'Cocktail', 'Dîner', 'Danse', 'Photo', 'Brunch', 'Logistique', 'Autre'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Field label="Lieu">
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Jardin du domaine"
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Prévoyez d’être dix minutes à l’heure, la circulation est lente."
            />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={submit} loading={saving}>
            {editing ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

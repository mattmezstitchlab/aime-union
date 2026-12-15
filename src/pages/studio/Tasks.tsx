import { useMemo, useState } from 'react';
import { ListChecks, Plus, Trash2 } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import type { Task } from '../../lib/types';
import { formatShortDate } from '../../lib/format';
import { Button, Card, Field, Input, Select, useToast } from '../../components/ui';

const CATEGORIES = ['Administratif', 'Presta', 'Décoration', 'Repas', 'Hébergement', 'Photo', 'Invités', 'Jour J'];

export default function Tasks() {
  const { bundle, createResource, updateResource, deleteResource } = useStudio();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [due, setDue] = useState('');
  const [priority, setPriority] = useState('normale');
  const [error, setError] = useState<string | null>(null);

  const tasks = bundle?.tasks ?? [];

  const grouped = useMemo(() => {
    const tasks = bundle?.tasks ?? [];
    const map = new Map<string, Task[]>();
    tasks.forEach((task) => {
      const key = task.category || 'Divers';
      const list = map.get(key) || [];
      list.push(task);
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, [bundle]);

  if (!bundle) return null;

  const done = tasks.filter((task) => task.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const add = async () => {
    if (!title.trim()) {
      setError('Écrivez la tâche à réaliser.');
      return;
    }
    try {
      await createResource('tasks', {
        title: title.trim(),
        category,
        due_date: due || null,
        priority,
        done: false,
      });
      setTitle('');
      setDue('');
      setError(null);
      toast('Tâche ajoutée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Ajout impossible.', 'error');
    }
  };

  const toggle = async (task: Task) => {
    try {
      await updateResource('tasks', task.id, { done: !task.done });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }
  };

  const remove = async (task: Task) => {
    try {
      await deleteResource('tasks', task.id);
      toast('Tâche supprimée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1">
            <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">Progression</p>
            <p className="mt-2 font-display text-[2.2rem] leading-none">
              {done}
              <span className="text-[1.1rem] text-muted"> / {tasks.length}</span>
            </p>
          </div>
          <div className="w-full max-w-sm">
            <div className="h-2 w-full overflow-hidden bg-sand">
              <div className="h-full bg-ink transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-[0.78rem] text-muted">{pct}% de la check-list terminée</p>
          </div>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <p className="mb-4 text-[0.68rem] uppercase tracking-[0.18em] text-muted">Ajouter une tâche</p>
        <div className="grid gap-3 md:grid-cols-[1.6fr_0.9fr_0.8fr_0.7fr_auto] md:items-end">
          <Field label="Tâche">
            <Input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder="Réserver l’officiant de l’état civil"
            />
          </Field>
          <Field label="Catégorie">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Field label="Échéance">
            <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </Field>
          <Field label="Priorité">
            <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="basse">Basse</option>
              <option value="normale">Normale</option>
              <option value="haute">Haute</option>
            </Select>
          </Field>
          <Button onClick={add} icon={<Plus size={14} />}>
            Ajouter
          </Button>
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </Card>

      {tasks.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <ListChecks size={26} className="mb-4 text-clay" />
          <p className="font-display text-[1.4rem]">Votre check-list est vide</p>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Papeterie, administrateur, traiteur, fleuriste… ajoutez tout ce qui reste à faire, avec une
            échéance.
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {grouped.map(([group, items]) => (
            <Card key={group} className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                <h3 className="font-display text-[1.25rem]">{group}</h3>
                <span className="text-[0.75rem] text-muted">
                  {items.filter((item) => item.done).length}/{items.length}
                </span>
              </div>
              <ul className="divide-y divide-line/70">
                {items.map((task) => (
                  <li key={task.id} className="flex items-center gap-4 px-5 py-3.5">
                    <button
                      onClick={() => toggle(task)}
                      className={`grid h-5 w-5 shrink-0 place-items-center border transition-colors ${
                        task.done ? 'border-sage bg-sage text-white' : 'border-line hover:border-clay'
                      }`}
                      aria-label={task.done ? 'Marquer à faire' : 'Marquer comme fait'}
                    >
                      {task.done && (
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={`text-[0.92rem] ${task.done ? 'text-muted line-through' : ''}`}>{task.title}</p>
                      <p className="mt-0.5 text-[0.72rem] text-muted">
                        {task.due_date ? `Échéance ${formatShortDate(task.due_date)}` : 'Sans échéance'}
                        {task.priority === 'haute' && <span className="ml-2 text-clay">· priorité haute</span>}
                      </p>
                    </div>
                    <button
                      onClick={() => remove(task)}
                      className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                      title="Supprimer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

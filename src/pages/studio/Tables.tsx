import { occupied, placementError, seats } from '../../../api/_seating.js';
import { useState } from 'react';
import { GripVertical, Plus, Trash2, Users } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import { Badge, Button, Card, Field, Input, Modal, Select, useToast } from '../../components/ui';

export default function Tables() {
  const { bundle, createResource, updateResource, deleteResource } = useStudio();
  const { toast } = useToast();
  const [query,setQuery]=useState('');
  const [view,setView]=useState<'tables'|'check'>('tables');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', capacity: 10, shape: 'Ronde', notes: '' });
  const [dragging, setDragging] = useState<number | null>(null);
  const [overTable, setOverTable] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!bundle) return null;
  const { guests, tables } = bundle;

  const placed = guests.filter((guest) => guest.table_id);
  const unplaced = guests.filter((guest) => !guest.table_id);

  const guestsOfTable = (() => {
    const map = new Map<number, typeof guests>();
    placed.forEach((guest) => {
      const list = map.get(guest.table_id as number) || [];
      list.push(guest);
      map.set(guest.table_id as number, list);
    });
    return map;
  })();

  const assign = async (guestId: number, tableId: number | null) => {
    const guest=guests.find(g=>g.id===guestId);if(!guest||saving)return;
    const problem=placementError(guests,tables,guest,tableId);if(problem){toast(problem,'error');return;}
    setSaving(true);
    try {
      await updateResource('guests', guestId, { table_id: tableId });
      toast(tableId ? 'Convive installé à table.' : 'Convive retiré des tables.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }finally{setSaving(false)}
  };

  const addTable = async () => {
    if (!form.name.trim()||!Number.isInteger(form.capacity)||form.capacity<1||form.capacity>500) {
      setError('Indiquez un nom et une capacité de 1 à 500.');
      return;
    }
    setSaving(true);
    try {
      await createResource('tables', { ...form, sort_order: tables.length + 1 });
      setForm({ name: '', capacity: 10, shape: 'Ronde', notes: '' });
      setOpen(false);
      toast('Table créée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Création impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const removeTable = async (id: number, name: string) => {
    try {
      await deleteResource('tables', id);
      toast(`Table « ${name} » supprimée.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  const totalCapacity = tables.reduce((sum, table) => sum + (table.capacity || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 text-[0.85rem] text-muted">
          <span>
            <strong className="text-ink">{tables.length}</strong> tables
          </span>
          <span>
            <strong className="text-ink">{placed.reduce((n,g)=>n+seats(g),0)}</strong> places occupées
          </span>
          <span>
            <strong className="text-ink">{unplaced.reduce((n,g)=>n+seats(g),0)}</strong> places à affecter
          </span>
          <span>
            capacité totale <strong className="text-ink">{totalCapacity}</strong>
          </span>
        </div>
        <Button size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
          Ajouter une table
        </Button>
      </div>

      <div className="flex flex-wrap gap-2"><Button variant={view==='tables'?'primary':'outline'} onClick={()=>setView('tables')}>Tables</Button><Button variant={view==='check'?'primary':'outline'} onClick={()=>setView('check')}>Vérifier</Button></div>
      {view==='check'&&<Card className="space-y-3 p-5"><h2 className="font-bold">Contrôle des capacités</h2>{tables.map(t=><p key={t.id} className="text-sm">{t.name} · {occupied(guests,t.id)}/{t.capacity} places · {occupied(guests,t.id)>t.capacity?'Surcapacité : '+(occupied(guests,t.id)-t.capacity):t.capacity-occupied(guests,t.id)+' libres'}</p>)}<p className="text-sm">Les invitations affectées réservent leurs places, quel que soit le statut RSVP.</p></Card>}
      <Card className="border-dashed p-5">
        <Input aria-label="Rechercher un invité sans table" placeholder="Rechercher un invité" value={query} onChange={e=>setQuery(e.target.value)}/>
        <p className="mb-3 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
          Sans table · glissez un convive pour l’installer
        </p>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragging) assign(dragging, null);
            setDragging(null);
          }}
          className="flex flex-wrap gap-2"
        >
          {unplaced.length === 0 ? (
            <p className="text-sm text-muted">Tous les invités sont placés. </p>
          ) : (
            unplaced.filter(g=>g.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())).map((guest) => (
              <div key={guest.id} className="space-y-1"><button
                draggable
                onDragStart={() => setDragging(guest.id)}
                onDragEnd={() => setDragging(null)}
                className="flex cursor-grab items-center gap-2 rounded-none border border-line bg-white px-3 py-2 text-[0.82rem] transition-colors hover:border-clay"
              >
                <GripVertical size={13} className="text-muted" />
                {guest.name} · {seats(guest)} place(s)
                {guest.is_vip && <Badge tone="clay">VIP</Badge>}
              </button><Select aria-label={'Affecter '+guest.name} value="" disabled={saving} onChange={e=>{if(e.target.value)void assign(guest.id,Number(e.target.value))}}><option value="">Choisir une table</option>{tables.map(t=><option key={t.id} value={t.id} disabled={!!placementError(guests,tables,guest,t.id)}>{t.name} · {t.capacity-occupied(guests,t.id)} libres</option>)}</Select></div>
            ))
          )}
        </div>
      </Card>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {tables.map((table) => {
          const members = guestsOfTable.get(table.id) || [];
          const used=occupied(guests,table.id);
          const fill = table.capacity ? Math.round((used / table.capacity) * 100) : 0;
          return (
            <Card
              key={table.id}
              className={`p-5 transition-colors ${overTable === table.id ? 'border-clay bg-ivory' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setOverTable(table.id);
              }}
              onDragLeave={() => setOverTable(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOverTable(null);
                if (dragging) assign(dragging, table.id);
                setDragging(null);
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-[1.35rem]">{table.name}</h3>
                  <p className="mt-0.5 text-[0.78rem] text-muted">
                    {table.shape || 'Ronde'} · {used}/{table.capacity} places
                  </p>
                </div>
                <button
                  onClick={() => removeTable(table.id, table.name)}
                  className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                  title="Supprimer la table"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="mt-4 h-1.5 w-full overflow-hidden bg-sand">
                <div
                  className={`h-full ${fill > 100 ? 'bg-red-500' : 'bg-ink'}`}
                  style={{ width: `${Math.min(100, fill)}%` }}
                />
              </div>

              <ul className="mt-4 min-h-[42px] space-y-1.5">
                {members.map((guest) => (
                  <li
                    key={guest.id}
                    draggable
                    onDragStart={() => setDragging(guest.id)}
                    onDragEnd={() => setDragging(null)}
                    className="flex cursor-grab items-center justify-between gap-2 rounded-none border border-line/70 bg-ivory/60 px-2.5 py-1.5 text-[0.82rem]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <GripVertical size={12} className="text-muted" />
                      {guest.name}
                    </span>
                    <span className="shrink-0 text-[0.7rem] text-muted">{guest.party_size}</span><button type="button" className="min-h-11 underline text-xs" disabled={saving} onClick={()=>void assign(guest.id,null)}>Retirer</button>
                  </li>
                ))}
                {members.length === 0 && (
                  <li className="rounded-none border border-dashed border-line px-2.5 py-3 text-center text-[0.75rem] text-muted">
                    Déposez des convives ici
                  </li>
                )}
              </ul>
            </Card>
          );
        })}

        {tables.length === 0 && (
          <Card className="col-span-full flex flex-col items-center px-6 py-16 text-center">
            <Users size={26} className="mb-4 text-clay" />
            <p className="font-display text-[1.4rem]">Aucune table pour l’instant</p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Créez vos tables (10, 12, 14 couverts…), puis glissez-déposez vos invités dessus.
            </p>
            <Button className="mt-5" size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
              Créer la première table
            </Button>
          </Card>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nouvelle table">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de la table" error={error} className="sm:col-span-2">
            <Input
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setError(null);
              }}
              placeholder="Table des Quatre Saisons"
            />
          </Field>
          <Field label="Capacité">
            <Input
              type="number"
              min={1} max={500}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
            />
          </Field>
          <Field label="Forme">
            <Select value={form.shape} onChange={(e) => setForm({ ...form, shape: e.target.value })}>
              <option>Ronde</option>
              <option>Rectangulaire</option>
              <option>Impériale</option>
              <option>Ovale</option>
            </Select>
          </Field>
          <Field label="Note" className="sm:col-span-2">
            <Input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Proche de la piste de danse"
            />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={addTable} loading={saving}>
            Créer la table
          </Button>
        </div>
      </Modal>
    </div>
  );
}

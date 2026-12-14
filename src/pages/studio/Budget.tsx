import {budgetAmounts} from '../../../api/_budget.js';
import { useState } from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import type { BudgetItem } from '../../lib/types';
import { euro } from '../../lib/format';
import { Badge, Button, Card, Field, Input, Modal, Select, useToast } from '../../components/ui';

const CATEGORIES = ['Lieu', 'Traiteur', 'Photographie', 'Musique', 'Fleurs & décoration', 'Papeterie', 'Mode', 'Transport', 'Hébergement', 'Divers'];

const EMPTY = { category: CATEGORIES[0], label: '', planned: 0, actual: 0, notes: '', paid: false, paid_amount: 0 };

export default function Budget() {
  const { bundle, createResource, updateResource, deleteResource } = useStudio();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetItem | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!bundle) return null;
  const { budget } = bundle;

  const totals = (() => {
    const planned = budget.reduce((sum, item) => sum + Number(item.planned || 0), 0);
    const actual = budget.reduce((sum, item) => sum + Number(item.actual || 0), 0);
    const paid = budget.reduce((sum,item)=>sum+(item.paid_amount==null?(item.paid?Number(item.actual):0):Number(item.paid_amount)),0);
    return { planned, actual, paid };
  })();

  const byCategory = (() => {
    const map = new Map<string, { planned: number; actual: number }>();
    budget.forEach((item) => {
      const current = map.get(item.category) || { planned: 0, actual: 0 };
      map.set(item.category, {
        planned: current.planned + Number(item.planned || 0),
        actual: current.actual + Number(item.actual || 0),
      });
    });
    return Array.from(map.entries());
  })();

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setError(null);
    setOpen(true);
  };

  const openEdit = (item: BudgetItem) => {
    setEditing(item);
    setForm({
      category: item.category,
      label: item.label,
      planned: Number(item.planned || 0),
      actual: Number(item.actual || 0),
      notes: item.notes || '',
      paid: item.paid,
      paid_amount: item.paid_amount==null?(item.paid?Number(item.actual):0):Number(item.paid_amount),
    });
    setError(null);
    setOpen(true);
  };

  const submit = async () => {
    if (!form.label.trim()) {
      setError('Donnez un nom à la dépense.');
      return;
    }
    try{budgetAmounts(form)}catch(e){setError(e instanceof Error?e.message:'Montants invalides.');return;}
    setSaving(true);
    try {
      if (editing) {
        await updateResource('budget', editing.id, form);
        toast('Poste mis à jour.');
      } else {
        await createResource('budget', form);
        toast('Poste ajouté au budget.');
      }
      setOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePaid = async (item: BudgetItem) => {
    try {
      const a=budgetAmounts(item);
      if(a.paid===a.committed&&a.paid>0){if(!window.confirm('Remettre le montant versé à zéro ?'))return;await updateResource('budget',item.id,{paid:false,paid_amount:0});}
      else{if(!window.confirm('Déclarer le montant engagé entièrement réglé ?'))return;await updateResource('budget',item.id,{paid:true,paid_amount:a.committed/100});}
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }
  };

  const remove = async (item: BudgetItem) => {
    if(!window.confirm('Supprimer ce poste et son suivi des versements ?'))return;
    try {
      await deleteResource('budget', item.id);
      toast('Poste supprimé.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  const pct = totals.planned > 0 ? Math.round((totals.actual / totals.planned) * 100) : 0;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Budget prévu', value: euro(totals.planned) },
          { label: 'Engagé', value: euro(totals.actual) },
          { label: 'Déjà réglé', value: euro(totals.paid) },
          { label: 'Reste à payer', value: euro(Math.max(0, totals.actual - totals.paid)) },
        ].map((item) => (
          <Card key={item.label} className="px-5 py-4">
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted">{item.label}</p>
            <p className="mt-2 font-display text-[1.8rem] leading-none">{item.value}</p>
          </Card>
        ))}
      </section>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">Consommation du budget</p>
            <p className="mt-2 font-display text-[1.9rem] leading-none">{pct} %</p>
          </div>
          <Button size="sm" onClick={openCreate} icon={<Plus size={14} />}>
            Ajouter un poste
          </Button>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden bg-sand">
          <div
            className={`h-full transition-all ${pct > 100 ? 'bg-red-500' : 'bg-ink'}`}
            style={{ width: `${Math.min(100, pct)}%` }}
          />
        </div>
        {byCategory.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {byCategory.map(([category, values]) => {
              const ratio = values.planned > 0 ? Math.round((values.actual / values.planned) * 100) : 0;
              return (
                <div key={category} className="rounded-none border border-line p-4">
                  <p className="text-[0.8rem]">{category}</p>
                  <p className="mt-1 text-[0.78rem] text-muted">
                    {euro(values.actual)} / {euro(values.planned)}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden bg-sand">
                    <div
                      className={`h-full ${ratio > 100 ? 'bg-red-500' : 'bg-ink'}`}
                      style={{ width: `${Math.min(100, ratio)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        {budget.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Wallet size={26} className="mb-4 text-clay" />
            <p className="font-display text-[1.4rem]">Le budget est vide</p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Ajoutez le lieu, le traiteur, la photo… pour savoir en permanence où vous en êtes.
            </p>
            <Button className="mt-5" size="sm" onClick={openCreate} icon={<Plus size={14} />}>
              Ajouter un poste
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[0.87rem]">
              <thead className="border-b border-line bg-ivory/60 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Poste</th>
                  <th className="px-4 py-3 font-medium">Catégorie</th>
                  <th className="px-4 py-3 text-right font-medium">Prévu</th>
                  <th className="px-4 py-3 text-right font-medium">Engagé</th>
                  <th className="px-4 py-3 font-medium">Réglé</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {budget.map((item) => (
                  <tr key={item.id} className="border-b border-line/70 transition-colors hover:bg-ivory/60">
                    <td className="px-5 py-3.5">
                      <p>{item.label}</p>
                      {item.notes && <p className="text-[0.75rem] text-muted">{item.notes}</p>}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone="neutral">{item.category}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">{euro(item.planned)}</td>
                    <td className="px-4 py-3.5 text-right">{euro(item.actual)}</td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => togglePaid(item)}
                        className={`rounded-none border px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                          item.paid ? 'bg-sage/15 text-sage' : 'border border-line text-muted hover:border-clay'
                        }`}
                      >
                        {euro(item.paid_amount==null?(item.paid?Number(item.actual):0):item.paid_amount)} versés
                      </button><p className="mt-1 text-xs text-muted">Solde : {euro(Number(item.actual)-(item.paid_amount==null?(item.paid?Number(item.actual):0):Number(item.paid_amount)))}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(item)}
                          className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-sand hover:text-ink"
                          title="Modifier"
                        >
                          <PencilIcon />
                        </button>
                        <button
                          onClick={() => remove(item)}
                          className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                          title="Supprimer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Modifier le poste' : 'Nouveau poste'}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Intitulé" error={error} className="sm:col-span-2">
            <Input
              value={form.label}
              onChange={(e) => {
                setForm({ ...form, label: e.target.value });
                setError(null);
              }}
              placeholder="Traiteur — menu dégustation"
            />
          </Field>
          <Field label="Catégorie">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Field label="Prévu (€)">
            <Input
              type="number"
              step={0.01}
              min={0}
              value={form.planned}
              onChange={(e) => setForm({ ...form, planned: Number(e.target.value) })}
            />
          </Field>
          <Field label="Engagé (€)">
            <Input
              type="number"
              min={0}
              value={form.actual}
              onChange={(e) => setForm({ ...form, actual: Number(e.target.value) })}
            />
          </Field>
          <Field label="Note" className="sm:col-span-2">
            <Input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Acompte versé le 12 mai"
            />
          </Field>
        </div>
        <Field label="Montant versé cumulé (€)"><Input type="number" min={0} step={0.01} max={form.actual} value={form.paid_amount} onChange={e=>setForm({...form,paid_amount:Number(e.target.value),paid:Number(e.target.value)===form.actual&&form.actual>0})}/></Field>
        <p className="mt-2 text-sm text-muted">Solde prévisionnel : {euro(form.actual-form.paid_amount)}. Montants déclaratifs, aucun paiement bancaire.</p>
        <label className="mt-4 flex items-center gap-2.5 text-[0.82rem] text-ink2">
          <input
            type="checkbox"
            checked={form.actual>0&&form.paid_amount===form.actual}
            onChange={(e) => setForm({ ...form, paid: e.target.checked,paid_amount:e.target.checked?form.actual:0 })}
            className="h-4 w-4 accent-[#b08576]"
          />
          Facture réglée
        </label>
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

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" />
    </svg>
  );
}

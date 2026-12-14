import { useState } from 'react';
import { Copy, Download, Pencil, Plus, Search, Trash2, UserPlus, Users, Share2, Mail, MessageCircle } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import type { Guest, GuestStatus } from '../../lib/types';
import { Badge, Button, Card, Field, Input, Modal, Select, Textarea, useToast } from '../../components/ui';

import {invitationDraft} from '../../lib/invitationDraft';
import {csvCell} from '../../lib/csvCell';

const STATUS_META: Record<GuestStatus, { label: string; tone: string }> = {
  pending: { label: 'En attente', tone: 'amber' },
  accepted: { label: 'Accepte', tone: 'sage' },
  declined: { label: 'Décline', tone: 'red' },
  maybe: { label: 'À confirmer', tone: 'blue' },
};

const EMPTY_GUEST = {
  name: '',
  email: '',
  phone: '',
  group_name: '',
  side: 'A',
  status: 'pending' as GuestStatus,
  party_size: 1,
  meal: '',
  allergies: '',
  message: '',
  song_request: '',
  is_vip: false,
  table_id: null as number | null,
  moment_access: [] as number[]|null,
};

export default function Guests() {
  const { bundle, createResource, updateResource, deleteResource, wedding } = useStudio();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | GuestStatus | 'diet' | 'songs'>('all');
  const [editing, setEditing] = useState<Guest | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_GUEST);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [shareId,setShareId]=useState<number|null>(null);

  if (!bundle || !wedding) return null;
  const { guests, tables } = bundle;
  const recipient=guests.find(g=>g.id===shareId);
  const share=recipient&&wedding.published&&bundle.publicEnabled&&recipient.token?invitationDraft({origin:window.location.origin,slug:wedding.slug,token:recipient.token,name:recipient.name,email:recipient.email,phone:recipient.phone||'',title:wedding.title}):null;

  const filtered = (() => {
    const norm=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const term = norm(search.trim());
    return guests.filter((guest) => {
      const matchStatus = filter === 'all' || guest.status === filter || (filter==='diet' && Boolean(guest.meal?.trim()||guest.allergies?.trim())) || (filter==='songs' && guest.status==='accepted' && Boolean(guest.song_request?.trim()));
      const matchTerm =
        !term ||
        norm(guest.name).includes(term) ||
        norm(guest.email || '').includes(term) ||
        norm(guest.group_name || '').includes(term);
      return matchStatus && matchTerm;
    });
  })();

  const stats = {
    total: guests.length,
    accepted: guests.filter((g) => g.status === 'accepted').length,
    declined: guests.filter((g) => g.status === 'declined').length,
    pending: guests.filter((g) => g.status === 'pending').length,
    maybe: guests.filter(g=>g.status==='maybe').length,
    people: guests.filter((g) => g.status === 'accepted').reduce((sum, g) => sum + (g.party_size || 1), 0),
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_GUEST);
    setErrors({});
    setOpen(true);
  };

  const openEdit = (guest: Guest) => {
    setEditing(guest);
    setForm({
      name: guest.name,
      email: guest.email,
      phone: guest.phone || '',
      group_name: guest.group_name || '',
      side: guest.side || 'A',
      status: guest.status,
      party_size: guest.party_size || 1,
      meal: guest.meal || '',
      allergies: guest.allergies || '',
      message: guest.message || '',
      song_request: guest.song_request || '',
      is_vip: guest.is_vip,
      table_id: guest.table_id ?? null,
      moment_access: guest.moment_access===undefined?[]:guest.moment_access,
    });
    setErrors({});
    setOpen(true);
  };

  const submit = async () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Le nom est obligatoire.';
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) next.email = 'Adresse e-mail invalide.';
    if (!Number.isInteger(form.party_size)||form.party_size<1||form.party_size>50) next.party_size = 'De 1 à 50 personnes.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      if (editing) {
        await updateResource('guests', editing.id, form);
        toast('Invité mis à jour.');
      } else {
        await createResource('guests', form);
        toast('Invité ajouté à la liste.');
      }
      setOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (guest: Guest) => {
    if(!window.confirm('Supprimer cet invité et sa réponse ? Son lien personnel ne sera plus valable.'))return;
    try {
      await deleteResource('guests', guest.id);
      toast(`${guest.name} a été retiré de la liste.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  const copyInvite = async (guest: Guest) => {
    if(!wedding.published||!bundle.publicEnabled||!guest.token){toast('Invitation indisponible : publication requise.', 'error');return;}
    const url = `${window.location.origin}/site/${wedding.slug}?invite=${encodeURIComponent(guest.token)}`;
    try {
      await navigator.clipboard.writeText(url);
      toast('Lien d’invitation personnel copié.');
    } catch {
      toast('Copie impossible dans ce navigateur.', 'error');
    }
  };

  const exportCsv = () => {
    const header = ['Nom', 'E-mail', 'Téléphone', 'Groupe', 'Statut', 'Personnes', 'Repas', 'Allergies', 'Table'];
    const rows = filtered.filter(g=>g.status!=='pending').map((guest) => [
      guest.name,
      guest.email,
      guest.phone || '',
      guest.group_name || '',
      STATUS_META[guest.status].label,
      guest.party_size,
      guest.meal || '',
      guest.allergies || '',
      tables.find((table) => table.id === guest.table_id)?.name || '',
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(csvCell).join(';'))
      .join('\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invites-${wedding.slug}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast('Fichier CSV exporté.');
  };

  const tableName = (id: number | null) => tables.find((table) => table.id === id)?.name || '—';

  return (
    <div className="space-y-6">
      <section className="grid border-t border-line sm:grid-cols-2 xl:grid-cols-6">
        {[
          { label: 'Invités', value: stats.total },
          { label: 'Acceptent', value: stats.accepted },
          { label: 'Déclinent', value: stats.declined },
          { label: 'En attente', value: stats.pending },
          { label: 'À confirmer', value: stats.maybe },
          { label: 'Personnes confirmées', value: stats.people },
        ].map((item) => (
          <div key={item.label} className="border-b border-r border-line px-5 py-5 last:border-r-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">{item.label}</p>
            <p className="mt-2.5 text-[1.9rem] font-extrabold leading-none tracking-[-0.045em]">{item.value}</p>
          </div>
        ))}
      </section>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un nom, un e-mail, un groupe…"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['all', 'accepted', 'pending', 'maybe', 'declined','diet','songs'] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`rounded-none border px-3.5 py-1.5 text-[0.74rem] uppercase tracking-[0.1em] transition-colors ${
                    filter === key
                      ? 'border-clay bg-clay text-white'
                      : 'border-line bg-white text-ink2 hover:border-clay'
                  }`}
                >
                  {key === 'all' ? 'Tous' : key==='diet'?'Besoins alimentaires':key==='songs'?'Musique (présents)':STATUS_META[key].label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={!filtered.some(g=>g.status!=='pending')} onClick={exportCsv} icon={<Download size={14} />}>
              Exporter les réponses affichées
            </Button>
            <Button size="sm" onClick={openCreate} icon={<Plus size={14} />}>
              Ajouter un invité
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Users size={26} className="mb-4 text-clay" />
            <p className="font-display text-[1.4rem]">{guests.length?'Aucun résultat pour ces filtres':'Aucun invité pour l’instant'}</p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Ajoutez vos proches et suivez leurs réponses.
            </p>
            <Button className="mt-5" size="sm" onClick={openCreate} icon={<UserPlus size={14} />}>
              Ajouter le premier invité
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-[0.87rem]">
              <thead className="border-b border-line bg-ivory/60 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Invité</th>
                  <th className="px-4 py-3 font-medium">Groupe</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium">Pers.</th>
                  <th className="px-4 py-3 font-medium">Repas</th>
                  <th className="px-4 py-3 font-medium">Table</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((guest) => (
                  <tr key={guest.id} className="border-b border-line/70 transition-colors hover:bg-ivory/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center border border-line text-[0.78rem] font-bold uppercase">
                          {guest.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate">
                            {guest.name}
                            {guest.is_vip && <span className="ml-2 text-[0.62rem] uppercase tracking-[0.12em] text-clay">VIP</span>}
                          </p>
                          <p className="truncate text-[0.75rem] text-muted">{guest.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-muted">{guest.group_name || '—'}</td>
                    <td className="px-4 py-3.5">
                      <Badge tone={STATUS_META[guest.status].tone}>{STATUS_META[guest.status].label}</Badge>
                    </td>
                    <td className="px-4 py-3.5">{guest.party_size}</td>
                    <td className="px-4 py-3.5 text-muted">{guest.meal || '—'}</td>
                    <td className="px-4 py-3.5 text-muted">{tableName(guest.table_id)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          disabled={!wedding.published||!bundle.publicEnabled||!guest.token}
                          aria-label={'Partager le lien de '+guest.name}
                          onClick={() => setShareId(guest.id)}
                          className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-sand hover:text-ink"
                          title="Partager l’invitation"
                        >
                          <Share2 size={14} />
                        </button>
                        <button
                          onClick={() => openEdit(guest)}
                          className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-sand hover:text-ink"
                          title="Modifier"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => remove(guest)}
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

      <Modal open={shareId!==null} onClose={()=>setShareId(null)} title="Partager une invitation">
        {share&&recipient?<div className="space-y-4"><p className="text-lg font-semibold">{recipient.name}</p><p className="text-sm text-muted">Ce lien personnel permet de répondre à l’invitation. Ne le transmettez qu’au destinataire prévu. L’envoi reste à votre initiative.</p><Field label="Lien personnel"><Input readOnly value={share.url}/></Field><Field label="Message préparé"><Textarea readOnly rows={6} value={share.message}/></Field><div className="flex flex-wrap gap-2"><Button variant="outline" icon={<Copy size={15}/>} onClick={()=>void copyInvite(recipient)}>Copier le lien</Button>{share.mail&&<a className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-ink px-4 text-sm text-white" href={share.mail}><Mail size={15}/>Préparer un e-mail</a>}{share.sms&&<a className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-ink px-4 text-sm text-white" href={share.sms}><MessageCircle size={15}/>Préparer un SMS</a>}</div><p className="text-xs text-muted">Aucun message n’est envoyé automatiquement. Vérifiez le destinataire dans votre application de messagerie.</p></div>:<p role="status">Invitation indisponible : vérifiez la publication et le lien personnel.</p>}
      </Modal>
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Modifier l’invité' : 'Nouvel invité'}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom complet" error={errors.name} className="sm:col-span-2">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Camille Dupont"
            />
          </Field>
          <Field label="E-mail" error={errors.email}>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="camille@exemple.fr"
            />
          </Field>
          <Field label="Téléphone">
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="06 12 34 56 78"
            />
          </Field>
          <Field label="Groupe / famille">
            <Input
              value={form.group_name}
              onChange={(e) => setForm({ ...form, group_name: e.target.value })}
              placeholder="Famille Martin"
            />
          </Field>
          <Field label="Côté">
            <Select value={form.side} onChange={(e) => setForm({ ...form, side: e.target.value })}>
              <option value="A">Côté {wedding.partner_a}</option>
              <option value="B">Côté {wedding.partner_b}</option>
              <option value="Autre">Autre</option>
            </Select>
          </Field>
          <Field label="Statut">
            <Select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as GuestStatus })}
            >
              {Object.entries(STATUS_META).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Nombre de personnes" error={errors.party_size}>
            <Input
              type="number"
              min={1}
              max={50}
              value={form.party_size}
              onChange={(e) => setForm({ ...form, party_size: Number(e.target.value) })}
            />
          </Field>
          <Field label="Table">
            <Select
              value={form.table_id ?? ''}
              onChange={(e) =>
                setForm({ ...form, table_id: e.target.value ? Number(e.target.value) : null })
              }
            >
              <option value="">Non placé</option>
              {tables.map((table) => (
                <option key={table.id} value={table.id}>
                  {table.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Repas">
            <Select value={form.meal} onChange={(e) => setForm({ ...form, meal: e.target.value })}>
              <option value="">Sans préférence</option>
              <option>Classique</option>
              <option>Végétarien</option>
              <option>Végan</option>
              <option>Sans gluten</option>
            </Select>
          </Field>
          <Field label="Allergies & intolérances">
            <Input
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              placeholder="Gluten, fruits à coque…"
            />
          </Field>
          <Field label="Chanson demandée">
            <Input
              value={form.song_request}
              onChange={(e) => setForm({ ...form, song_request: e.target.value })}
              placeholder="Le titre qui vous fera danser"
            />
          </Field>
          <Field label="Message reçu" className="sm:col-span-2">
            <Textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              rows={3}
              placeholder="Note laissée par l’invité…"
            />
          </Field>
        </div>

        <section className="mt-6 space-y-3" aria-label="Accès au programme"><h3 className="font-bold">Moments accessibles par lien personnel</h3><p className="text-xs text-muted">Le programme détaillé est réservé aux invitations personnelles. La couverture et les autres informations publiées restent publiques.</p><label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={form.moment_access===null} onChange={e=>setForm({...form,moment_access:e.target.checked?null:[]})}/>Tous les moments, y compris les futurs ajouts</label>{form.moment_access!==null&&bundle.schedule.map(m=><label key={m.id} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={form.moment_access?.includes(m.id)??false} onChange={e=>setForm({...form,moment_access:e.target.checked?[...(form.moment_access||[]),m.id]:(form.moment_access||[]).filter(id=>id!==m.id)})}/>{m.start_time} · {m.title}</label>)}{form.moment_access!==null&&!bundle.schedule.length&&<p className="text-sm text-muted">Ajoutez d’abord des moments au programme.</p>}</section>
        <div className="mt-6 flex items-center justify-between gap-4">
          <label className="flex items-center gap-2.5 text-[0.82rem] text-ink2">
            <input
              type="checkbox"
              checked={form.is_vip}
              onChange={(e) => setForm({ ...form, is_vip: e.target.checked })}
              className="h-4 w-4 accent-[#b08576]"
            />
            Invité prioritaire (VIP)
          </label>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submit} loading={saving}>
              {editing ? 'Enregistrer' : 'Ajouter'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

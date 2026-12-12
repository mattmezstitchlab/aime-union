import { useCallback, useEffect, useMemo, useState } from 'react';
import { Copy, Mail, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { apiGet, apiSend } from '../../lib/api';
import { categoryLabel, MISSION_STATUSES, PROVIDER_CATEGORIES, type ProviderMember, type ProviderMission } from '../../lib/pro';
import { useStudio } from '../../contexts/StudioContext';
import { Badge, Button, Card, Field, Input, Modal, Select, Textarea, useToast } from '../../components/ui';

interface TeamPayload {
  members: ProviderMember[];
  missions: ProviderMission[];
  schedule: { id: number; title: string; start_time: string; location: string | null }[];
  wedding: { id: number; slug: string; title: string };
}

const EMPTY_FORM = {
  name: '',
  email: '',
  company: '',
  phone: '',
  category: 'autre',
  mission_title: '',
  mission_description: '',
  mission_location: '',
  mission_starts_at: '',
  mission_ends_at: '',
  mission_fee: '',
  schedule_item_id: '',
};

export default function Providers() {
  const { wedding } = useStudio();
  const { toast } = useToast();
  const [data, setData] = useState<TeamPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProviderMission | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [invite, setInvite] = useState<{ url: string; token: string } | null>(null);

  const load = useCallback(async () => {
    if (!wedding) return;
    try {
      setLoading(true);
      const payload = await apiGet<TeamPayload>(`/api/team?wedding=${wedding.slug}`);
      setData(payload);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Chargement impossible.', 'error');
    } finally {
      setLoading(false);
    }
  }, [wedding, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const memberName = useMemo(() => {
    const map = new Map<number, ProviderMember>();
    (data?.members || []).forEach((member) => map.set(member.id, member));
    return map;
  }, [data?.members]);

  const openInvite = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setInvite(null);
    setOpen(true);
  };

  const openEdit = (mission: ProviderMission) => {
    const member = memberName.get(mission.member_id);
    setEditing(mission);
    setForm({
      name: member?.name || '',
      email: member?.email || '',
      company: member?.company || '',
      phone: member?.phone || '',
      category: mission.category || 'autre',
      mission_title: mission.title,
      mission_description: mission.description || '',
      mission_location: mission.location || '',
      mission_starts_at: mission.starts_at || '',
      mission_ends_at: mission.ends_at || '',
      mission_fee: String(mission.fee || ''),
      schedule_item_id: mission.schedule_item_id ? String(mission.schedule_item_id) : '',
    });
    setError(null);
    setOpen(true);
  };

  const submit = async () => {
    if (!wedding) return;
    if (!form.name.trim()) return setError('Indiquez le nom du professionnel.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError('Adresse e-mail invalide.');
    setSaving(true);
    try {
      if (editing) {
        await apiSend('/api/team', 'POST', {
          action: 'mission',
          wedding_id: wedding.id,
          id: editing.id,
          patch: {
            title: form.mission_title,
            description: form.mission_description,
            location: form.mission_location,
            starts_at: form.mission_starts_at,
            ends_at: form.mission_ends_at,
            fee: Number(form.mission_fee) || 0,
            schedule_item_id: form.schedule_item_id ? Number(form.schedule_item_id) : null,
          },
        });
        toast('Mission mise à jour.');
        setOpen(false);
      } else {
        const result = await apiSend<{ invite: { url: string; token: string } }>('/api/team', 'POST', {
          action: 'invite-provider',
          wedding_id: wedding.id,
          email: form.email.trim(),
          name: form.name.trim(),
          company: form.company.trim(),
          phone: form.phone.trim(),
          category: form.category,
          mission: {
            title: form.mission_title || `Prestation — ${form.name.trim()}`,
            description: form.mission_description,
            location: form.mission_location,
            starts_at: form.mission_starts_at,
            ends_at: form.mission_ends_at,
            fee: Number(form.mission_fee) || 0,
            schedule_item_id: form.schedule_item_id || null,
          },
        });
        setInvite({ url: result.invite.url, token: result.invite.token });
        toast('Invitation créée — partagez le lien.');
      }
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (mission: ProviderMission, status: string) => {
    if (!wedding) return;
    try {
      await apiSend('/api/team', 'POST', {
        action: 'mission',
        wedding_id: wedding.id,
        id: mission.id,
        patch: { status },
      });
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }
  };

  const revoke = async (member: ProviderMember) => {
    if (!wedding) return;
    try {
      await apiSend('/api/team', 'DELETE', {
        resource: 'member',
        wedding_id: wedding.id,
        id: member.id,
      });
      await load();
      toast('Accès révoqué.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Révocation impossible.', 'error');
    }
  };

  const copy = async (text: string) => {
    const url = text.startsWith('http') ? text : `${window.location.origin}${text}`;
    try {
      await navigator.clipboard.writeText(url);
      toast('Lien copié.');
    } catch {
      toast('Copie impossible dans ce navigateur.', 'error');
    }
  };

  if (loading || !data) {
    return <p className="py-16 text-center text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-muted">Chargement…</p>;
  }

  const providers = data.members.filter((member) => member.role === 'provider');

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[0.9rem] leading-relaxed text-muted">
          L’équipe de votre mariage : les deux mariés, les prestataires invités, leurs missions et leurs
          états. Les invitations sont des liens sécurisés, révocables et limités à ce mariage.
        </p>
        <Button size="sm" onClick={openInvite} icon={<Plus size={14} />}>
          Inviter un prestataire
        </Button>
      </div>

      <section className="grid border-t border-line sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Équipe', value: data.members.length },
          { label: 'Prestataires', value: providers.length },
          { label: 'Missions', value: data.missions.length },
          {
            label: 'Confirmées',
            value: data.missions.filter((mission) => mission.status === 'confirmed').length,
          },
        ].map((item) => (
          <div key={item.label} className="border-b border-r border-line px-5 py-5 last:border-r-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">{item.label}</p>
            <p className="mt-2.5 text-[1.9rem] font-extrabold leading-none tracking-[-0.045em]">{item.value}</p>
          </div>
        ))}
      </section>

      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h3 className="text-[1.1rem] font-extrabold uppercase tracking-[-0.03em]">Équipe & prestataires</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[0.87rem]">
            <thead className="border-b border-line bg-ivory/60 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Personne</th>
                <th className="px-4 py-3 font-medium">Rôle</th>
                <th className="px-4 py-3 font-medium">État</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data.members.map((member) => (
                <tr key={member.id} className="border-b border-line/70 transition-colors hover:bg-ivory/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-[0.75rem] text-muted">
                      {member.company ? `${member.company} · ` : ''}
                      {member.email}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em]">
                      {member.role === 'owner' ? 'Marié(e)' : categoryLabel(member.provider_category)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={member.status === 'active' ? 'sage' : member.status === 'revoked' ? 'red' : 'amber'}>
                      {member.status === 'active' ? 'Actif' : member.status === 'revoked' ? 'Révoqué' : 'Invité'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-1">
                      {member.role === 'provider' && member.status === 'invited' && member.invite_token && (
                        <button
                          onClick={() => copy(`/rejoindre?token=${member.invite_token}`)}
                          className="grid h-8 w-8 place-items-center rounded-none text-muted hover:bg-sand hover:text-ink"
                          title="Copier le lien d'invitation"
                        >
                          <Copy size={14} />
                        </button>
                      )}
                      {member.role === 'provider' && member.status !== 'revoked' && (
                        <button
                          onClick={() => revoke(member)}
                          className="grid h-8 w-8 place-items-center rounded-none text-muted hover:bg-red-50 hover:text-red-600"
                          title="Révoquer l'accès"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h3 className="text-[1.1rem] font-extrabold uppercase tracking-[-0.03em]">Missions</h3>
        </div>
        {data.missions.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Users size={24} className="mb-4 text-clay" />
            <p className="text-[1.15rem] font-bold uppercase tracking-[-0.02em]">Aucun prestataire invité</p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Invitez vos prestataires : ils retrouvent leurs missions, horaires et documents dans leur
              espace.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[0.87rem]">
              <thead className="border-b border-line bg-ivory/60 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Mission</th>
                  <th className="px-4 py-3 font-medium">Prestataire</th>
                  <th className="px-4 py-3 font-medium">État</th>
                  <th className="px-4 py-3 font-medium">Créneau</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {data.missions.map((mission) => {
                  const member = memberName.get(mission.member_id);
                  return (
                    <tr key={mission.id} className="border-b border-line/70 transition-colors hover:bg-ivory/60">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">{mission.title}</p>
                        <p className="text-[0.75rem] text-muted">
                          {categoryLabel(mission.category)}
                          {mission.location ? ` · ${mission.location}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-muted">{member?.company || member?.name || '—'}</td>
                      <td className="px-4 py-3.5">
                        <Select
                          value={mission.status}
                          onChange={(e) => changeStatus(mission, e.target.value)}
                          className="!h-9 !py-1 text-[0.78rem]"
                        >
                          {MISSION_STATUSES.map((status) => (
                            <option key={status.id} value={status.id}>
                              {status.label}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-3.5 text-muted">
                        {mission.starts_at ? `${mission.starts_at}${mission.ends_at ? ` → ${mission.ends_at}` : ''}` : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end">
                          <button
                            onClick={() => openEdit(mission)}
                            className="grid h-8 w-8 place-items-center rounded-none text-muted hover:bg-sand hover:text-ink"
                            title="Modifier"
                          >
                            <UserPlus size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Modifier la mission' : 'Inviter un prestataire'}>
        {invite && !editing ? (
          <div className="space-y-5">
            <p className="text-[0.9rem] leading-relaxed text-muted">
              L’invitation est un lien sécurisé, révocable et limité à votre mariage. Partagez-le par
              e-mail, SMS ou messagerie : le professionnel l’accepte depuis son compte UNION PRO.
            </p>
            <div className="border border-line bg-ivory px-4 py-3">
              <code className="break-all text-[0.78rem]">
                {`${window.location.origin}${invite.url}`}
              </code>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => copy(invite.url)} icon={<Copy size={14} />}>
                Copier le lien
              </Button>
              <Button variant="outline" onClick={() => setInvite(null)}>
                Inviter quelqu’un d’autre
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom du professionnel" error={error}>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Léa Martin" />
            </Field>
            <Field label="Société / structure">
              <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Studio Lumière" />
            </Field>
            <Field label="E-mail" className="sm:col-span-2">
              <Input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setError(null);
                }}
                placeholder="lea@studio-lumiere.fr"
              />
            </Field>
            <Field label="Téléphone">
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="06 12 34 56 78" />
            </Field>
            <Field label="Métier">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {PROVIDER_CATEGORIES.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Mission" className="sm:col-span-2">
              <Input
                value={form.mission_title}
                onChange={(e) => setForm({ ...form, mission_title: e.target.value })}
                placeholder="Photographie — reportage de la journée"
              />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Textarea
                value={form.mission_description}
                onChange={(e) => setForm({ ...form, mission_description: e.target.value })}
                rows={3}
                placeholder="Reportage complet, album fine-art, livraison sous 6 semaines."
              />
            </Field>
            <Field label="Lieu">
              <Input value={form.mission_location} onChange={(e) => setForm({ ...form, mission_location: e.target.value })} placeholder="Domaine de la Verrerie" />
            </Field>
            <Field label="Moment lié">
              <Select
                value={form.schedule_item_id}
                onChange={(e) => setForm({ ...form, schedule_item_id: e.target.value })}
              >
                <option value="">Aucun</option>
                {data.schedule.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.start_time} — {item.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Début">
              <Input value={form.mission_starts_at} onChange={(e) => setForm({ ...form, mission_starts_at: e.target.value })} placeholder="14:30" />
            </Field>
            <Field label="Fin">
              <Input value={form.mission_ends_at} onChange={(e) => setForm({ ...form, mission_ends_at: e.target.value })} placeholder="23:00" />
            </Field>
            <Field label="Rémunération (€)">
              <Input type="number" value={form.mission_fee} onChange={(e) => setForm({ ...form, mission_fee: e.target.value })} />
            </Field>
            <div className="flex items-center gap-2 self-end pb-1 text-[0.74rem] text-muted sm:col-span-2">
              <Mail size={13} /> L’envoi d’e-mail automatique n’est pas branché : partagez le lien manuellement.
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Annuler
              </Button>
              <Button onClick={submit} loading={saving}>
                {editing ? 'Enregistrer' : 'Créer l’invitation'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

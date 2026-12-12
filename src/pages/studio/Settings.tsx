import { useEffect, useState } from 'react';
import { Copy, Download, ExternalLink, Globe, RotateCcw, Save, Trash2, UserPlus } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet, apiSend } from '../../lib/api';
import { THEMES } from '../../lib/themes';
import { Badge, Button, Card, Field, Input, Select, useToast } from '../../components/ui';

const EMPTY = {
  partner_a: '',
  partner_b: '',
  title: '',
  wedding_date: '',
  venue: '',
  address: '',
  city: '',
  rsvp_deadline: '',
};

export default function Settings() {
  const { bundle, wedding, refresh } = useStudio();
  const { user } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [spouse, setSpouse] = useState({ name: '', email: '' });
  const [spouseInvite, setSpouseInvite] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!wedding) return;
    setForm({
      partner_a: wedding.partner_a,
      partner_b: wedding.partner_b,
      title: wedding.title,
      wedding_date: wedding.wedding_date ? wedding.wedding_date.slice(0, 10) : '',
      venue: wedding.venue,
      address: wedding.address || '',
      city: wedding.city || '',
      rsvp_deadline: wedding.rsvp_deadline || '',
    });
  }, [wedding]);

  if (!bundle || !wedding) return null;

  const publicUrl = `${window.location.origin}/site/${wedding.slug}`;

  const submit = async () => {
    if (!form.partner_a.trim() || !form.partner_b.trim()) {
      setError('Les deux prénoms sont nécessaires pour le titre du mini-site.');
      return;
    }
    if (!form.wedding_date) {
      setError('Indiquez la date du mariage.');
      return;
    }
    setSaving(true);
    try {
      await apiSend('/api/studio', 'PUT', {
        resource: 'wedding',
        id: wedding.id,
        weddingId: wedding.id,
        data: {
          partner_a: form.partner_a,
          partner_b: form.partner_b,
          title: form.title || `${form.partner_a} & ${form.partner_b}`,
          wedding_date: new Date(`${form.wedding_date}T15:00:00`).toISOString(),
          venue: form.venue,
          address: form.address,
          city: form.city,
          rsvp_deadline: form.rsvp_deadline || null,
        },
      });
      await refresh();
      toast('Informations enregistrées.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    try {
      await apiSend('/api/studio', 'PUT', {
        resource: 'wedding',
        id: wedding.id,
        weddingId: wedding.id,
        data: { published: !wedding.published },
      });
      await refresh();
      toast(wedding.published ? 'Mini-site repassé en brouillon.' : 'Mini-site publié.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }
  };

  const createProject = async () => {
    try {
      const result = await apiSend<{ wedding: { slug: string } }>('/api/studio', 'POST', {
        resource: 'wedding',
        action: 'new',
        weddingId: wedding.id,
        current: {
          partner_a: form.partner_a,
          partner_b: form.partner_b,
          title: form.title,
          venue: form.venue,
          city: form.city,
          wedding_date: form.wedding_date ? form.wedding_date+'T12:00:00Z' : null,
        },
      });
      window.localStorage.setItem('union.active-wedding', result.wedding.slug);
      await refresh();
      toast('Nouveau projet créé.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Création impossible.', 'error');
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast('Lien copié.');
    } catch {
      toast('Copie impossible dans ce navigateur.', 'error');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <Card className="p-6 sm:p-7">
          <h3 className="font-display text-[1.45rem]">Le mariage</h3>
          <p className="mt-1 text-[0.85rem] text-muted">Ces informations alimentent tout le mini-site.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Prénom du premier marié">
              <Input value={form.partner_a} onChange={(e) => setForm({ ...form, partner_a: e.target.value })} />
            </Field>
            <Field label="Prénom du second marié">
              <Input value={form.partner_b} onChange={(e) => setForm({ ...form, partner_b: e.target.value })} />
            </Field>
            <Field label="Titre du mini-site" className="sm:col-span-2">
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Camille & Étienne"
              />
            </Field>
            <Field label="Date du mariage" error={error}>
              <Input
                type="date"
                value={form.wedding_date}
                onChange={(e) => {
                  setForm({ ...form, wedding_date: e.target.value });
                  setError(null);
                }}
              />
            </Field>
            <Field label="Date limite de réponse">
              <Input
                type="date"
                value={form.rsvp_deadline}
                onChange={(e) => setForm({ ...form, rsvp_deadline: e.target.value })}
              />
            </Field>
            <Field label="Lieu">
              <Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
            </Field>
            <Field label="Ville">
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </Field>
            <Field label="Adresse" className="sm:col-span-2">
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Field>
          </div>

          <div className="mt-6 flex justify-end">
            <Button onClick={submit} loading={saving} icon={<Save size={15} />}>
              Enregistrer
            </Button>
          </div>
        </Card>

        <Card className="p-6 sm:p-7">
          <h3 className="font-display text-[1.45rem]">Direction artistique</h3>
          <p className="mt-1 text-[0.85rem] text-muted">Le thème s’applique à toutes les sections.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={async () => {
                  await apiSend('/api/studio', 'PUT', {
                    resource: 'wedding',
                    id: wedding.id,
                    weddingId: wedding.id,
                    data: { theme: theme.id, accent: theme.accent },
                  });
                  await refresh();
                  toast(`Thème « ${theme.name} » appliqué.`);
                }}
                className={`overflow-hidden rounded-none border text-left transition-all ${
                  wedding.theme === theme.id ? 'border-clay ring-1 ring-clay' : 'border-line hover:border-clay/60'
                }`}
              >
                <span
                  className="block h-14 w-full"
                  style={{ background: `linear-gradient(135deg, ${theme.bg} 0%, ${theme.bg} 50%, ${theme.accent} 50%)` }}
                />
                <span className="block px-3 py-2 text-[0.78rem]">{theme.name}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6 sm:p-7">
          <h3 className="font-display text-[1.45rem]">Compte & projets</h3>
          <p className="mt-1 text-[0.85rem] text-muted">
            Connecté avec <span className="text-ink">{user?.email}</span>.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="outline" onClick={createProject} icon={<RotateCcw size={14} />}>
              Créer un nouveau projet
            </Button>
          </div>
          <p className="mt-3 text-[0.78rem] leading-relaxed text-muted">
            Un nouveau projet repart avec un mini-site complet (sections, programme, invitation types) :
            vos données actuelles ne sont pas modifiées.
          </p>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-clay" />
            <h3 className="font-display text-[1.3rem]">Publication</h3>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <Badge tone={wedding.published ? 'sage' : 'amber'}>
              {wedding.published ? 'Publié' : 'Brouillon'}
            </Badge>
            <Button size="sm" disabled={!wedding.published && !bundle.publicEnabled} variant={wedding.published ? 'outline' : 'primary'} onClick={togglePublish}>
              {wedding.published ? 'Dépublier' : 'Publier'}
            </Button>
          </div>
          <p className="mt-4 text-[0.8rem] leading-relaxed text-muted">
            {bundle.publicEnabled ? 'Un brouillon est accessible uniquement par son propriétaire connecté.' : 'Recette privée : la publication publique et les réponses invités ne sont pas encore ouvertes. Vous pouvez prévisualiser le mini-site.'}
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-[1.3rem]">Lien de partage</h3>
          <p className="mt-3 break-all rounded-none border border-line bg-ivory/70 p-3 text-[0.76rem] text-ink2">
            {publicUrl}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button disabled={!bundle.publicEnabled || !wedding.published} variant="outline" size="sm" onClick={copyLink} icon={<Copy size={13} />}>
              Copier
            </Button>
            <a href={publicUrl} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" icon={<ExternalLink size={13} />}>
                Ouvrir
              </Button>
            </a>
          </div>
        </Card>


        <Card className="p-6 sm:p-7">
          <h3 className="font-display text-[1.45rem]">Équipe & compte</h3>
          <p className="mt-1 text-[0.85rem] text-muted">
            Invitez votre conjoint·e pour piloter le même mariage, ou exportez / supprimez vos données.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Prénom du conjoint·e">
              <Input
                value={spouse.name}
                onChange={(e) => setSpouse({ ...spouse, name: e.target.value })}
                placeholder="Camille"
              />
            </Field>
            <Field label="E-mail du conjoint·e">
              <Input
                type="email"
                value={spouse.email}
                onChange={(e) => setSpouse({ ...spouse, email: e.target.value })}
                placeholder="camille@exemple.fr"
              />
            </Field>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              onClick={async () => {
                try {
                  const result = await apiSend<{ invite: { url: string } }>('/api/team', 'POST', {
                    action: 'invite-spouse',
                    wedding_id: wedding.id,
                    name: spouse.name,
                    email: spouse.email,
                  });
                  setSpouseInvite(`${window.location.origin}${result.invite.url}`);
                  toast('Invitation créée — partagez ce lien.');
                } catch (err) {
                  toast(err instanceof Error ? err.message : 'Invitation impossible.', 'error');
                }
              }}
              icon={<UserPlus size={13} />}
            >
              Inviter mon/ma conjoint·e
            </Button>
            {spouseInvite && (
              <code className="max-w-full truncate border border-line bg-ivory px-3 py-2 text-[0.72rem]">
                {spouseInvite}
              </code>
            )}
          </div>

          <div className="mt-8 space-y-3 border-t border-line pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border border-line px-4 py-3">
              <div>
                <p className="text-[0.9rem] font-semibold">Exporter mes données</p>
                <p className="text-[0.78rem] text-muted">Archive JSON complète de vos mariages et de vos équipes.</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={<Download size={13} />}
                onClick={async () => {
                  try {
                    const payload = await apiGet<Record<string, unknown>>('/api/account?action=download');
                    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = 'union-export.json';
                    link.click();
                    URL.revokeObjectURL(url);
                    toast('Export téléchargé.');
                  } catch (err) {
                    toast(err instanceof Error ? err.message : 'Export impossible.', 'error');
                  }
                }}
              >
                Exporter
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border border-line px-4 py-3">
              <div>
                <p className="text-[0.9rem] font-semibold">Mot de passe</p>
                <p className="text-[0.78rem] text-muted">Un e-mail de récupération vous est envoyé.</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    await apiSend('/api/account', 'POST', {
                      action: 'password-reset',
                      email: user?.email,
                      redirectTo: `${window.location.origin}/connexion`,
                    });
                    toast('E-mail de récupération envoyé.');
                  } catch (err) {
                    toast(err instanceof Error ? err.message : 'Envoi impossible.', 'error');
                  }
                }}
              >
                Recevoir le lien
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border border-ink px-4 py-3">
              <div>
                <p className="text-[0.9rem] font-semibold">Supprimer mon compte</p>
                <p className="text-[0.78rem] text-muted">
                  Accès retirés, profil effacé, mariages dont vous êtes seul propriétaire supprimés.
                </p>
              </div>
              {confirmDelete ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    icon={<Trash2 size={13} />}
                    onClick={async () => {
                      try {
                        await apiSend('/api/account', 'POST', { action: 'delete-account' });
                        toast('Compte supprimé.');
                        window.location.href = '/';
                      } catch (err) {
                        toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
                      }
                    }}
                  >
                    Confirmer
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                    Annuler
                  </Button>
                </div>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setConfirmDelete(true)}>
                  Supprimer
                </Button>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-[1.3rem]">Identifiant</h3>
          <p className="mt-3 text-[0.82rem] text-muted">Identifiant public du mini-site</p>
          <p className="mt-1 font-mono text-[0.8rem] text-ink">{wedding.slug}</p>
          <p className="mt-4 text-[0.78rem] leading-relaxed text-muted">
            Les questions fréquentes sont gérées depuis le plan de table, les messages depuis l’onglet
            Communication.
          </p>
        </Card>
      </div>
    </div>
  );
}

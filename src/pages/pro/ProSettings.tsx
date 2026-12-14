import { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { apiGet, apiSend } from '../../lib/api';
import { usePro } from '../../contexts/ProContext';
import { useAuth } from '../../contexts/AuthContext';
import CreatePrivateProfile from '../../components/CreatePrivateProfile';
import {PROVIDER_CATEGORIES} from '../../lib/pro';
import { ACTIVITY_KINDS, UNIVERSES } from '../../lib/universes';
import { Badge, Button, Card, Field, Input, Select, Textarea, useToast } from '../../components/ui';

export default function ProSettings() {
  const { data, saveProfile, ecosystem, updateWorkspace, saveIdentity, createActivity } = usePro();
  const { user } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [activityTitle, setActivityTitle] = useState('');
  const [activityKind, setActivityKind] = useState('artiste');

  const workspace = ecosystem?.workspaces?.[0] || null;

  useEffect(() => {
    if (!ecosystem?.activities?.length) return;
  }, [ecosystem]);

  const profile = data?.profile;

  const exportData = async () => {
    setExporting(true);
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
    } finally {
      setExporting(false);
    }
  };

  const deleteAccount = async () => {
    setBusy(true);
    try {
      await apiSend('/api/account', 'POST', { action: 'delete-account' });
      toast('Compte supprimé.');
      window.location.href = '/';
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    try {
      await apiSend('/api/account', 'POST', {
        action: 'password-reset',
        email: user?.email,
        redirectTo: `${window.location.origin}/connexion`,
      });
      toast('E-mail de récupération envoyé (si le service d’e-mail est configuré).');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Envoi impossible.', 'error');
    }
  };

  const universe = UNIVERSES.find((item) => item.id === workspace?.universe) || UNIVERSES[0];

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Réglages</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Mon atelier professionnel
        </h2>
      </div>

      {workspace && (
        <Card className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <h3 className="text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
              Configuration de l’espace
            </h3>
            <Badge tone={workspace.published ? 'sage' : 'neutral'}>
              {workspace.published ? 'Publié' : 'Brouillon'}
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom de l’espace">
              <Input
                value={workspace.title}
                onChange={(e) => updateWorkspace(workspace.id, { title: e.target.value })}
              />
            </Field>
            <Field label="Univers" hint="Change la configuration d’instruments et de vocabulaire.">
              <Select
                value={workspace.universe}
                onChange={(e) => updateWorkspace(workspace.id, { universe: e.target.value })}
              >
                {UNIVERSES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                    {item.status !== 'operational' ? ' (en préparation)' : ''}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Couleur d’accent" hint="Identité graphique de l’espace.">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={(workspace.branding?.accent as string) || '#0a0a0a'}
                  onChange={(e) =>
                    updateWorkspace(workspace.id, { branding: { ...workspace.branding, accent: e.target.value } })
                  }
                  className="h-10 w-14 cursor-pointer border border-line bg-white p-1"
                />
                <Input
                  value={(workspace.branding?.accent as string) || '#0a0a0a'}
                  onChange={(e) =>
                    updateWorkspace(workspace.id, { branding: { ...workspace.branding, accent: e.target.value } })
                  }
                  className="font-mono text-xs"
                />
              </div>
            </Field>
            <Field label="Vocabulaire métier" hint="Vos propres mots pour vos instruments.">
              <Input
                value={workspace.vocabulary?.project || ''}
                onChange={(e) =>
                  updateWorkspace(workspace.id, {
                    vocabulary: { ...workspace.vocabulary, project: e.target.value },
                  })
                }
                placeholder="Commande"
              />
            </Field>
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
              Instruments activés — {universe.label}
            </p>
            <div className="flex flex-wrap gap-2">
              {universe.instruments.map((instrument) => (
                <span
                  key={instrument}
                  className="border border-line px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink2"
                >
                  {instrument}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[0.76rem] text-muted">
              L’activation d’instruments est propre à chaque univers : rien n’est imposé, rien n’est
              dupliqué.
            </p>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="mb-5 border-b border-line pb-4 text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
          Identité personnelle
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom affiché">
            <Input
              value={ecosystem?.identity?.display_name || ''}
              onChange={(e) => saveIdentity({ display_name: e.target.value })}
            />
          </Field>
          <Field label="Accroche">
            <Input
              value={ecosystem?.identity?.headline || ''}
              onChange={(e) => saveIdentity({ headline: e.target.value })}
              placeholder="Photographe de mariage à Annecy"
            />
          </Field>
          <Field label="Ville">
            <Input
              value={ecosystem?.identity?.city || ''}
              onChange={(e) => saveIdentity({ city: e.target.value })}
            />
          </Field>
          <Field label="Bio">
            <Textarea
              value={ecosystem?.identity?.bio || ''}
              onChange={(e) => saveIdentity({ bio: e.target.value })}
              rows={3}
            />
          </Field>
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
            Ajouter une activité
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Activité" className="min-w-[200px] flex-1">
              <Input
                value={activityTitle}
                onChange={(e) => setActivityTitle(e.target.value)}
                placeholder="Artiste plasticienne"
              />
            </Field>
            <Field label="Type" className="w-48">
              <Select value={activityKind} onChange={(e) => setActivityKind(e.target.value)}>
                {ACTIVITY_KINDS.map((kind) => (
                  <option key={kind.id} value={kind.id}>
                    {kind.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Button
              size="sm"
              onClick={async () => {
                if (!activityTitle.trim()) return;
                await createActivity({ title: activityTitle, kind: activityKind });
                setActivityTitle('');
                toast('Activité ajoutée.');
              }}
            >
              Ajouter
            </Button>
          </div>
        </div>
      </Card>

      {!profile && <CreatePrivateProfile/>}
      {profile && (
      <Card className="p-6">
        <h3 className="mb-5 border-b border-line pb-4 text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
          Identité de la structure
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de la structure">
            <Input
              value={profile.business_name}
              onChange={(e) => saveProfile({ business_name: e.target.value })}
            />
          </Field>
          <Field label="Métier">
            <Select value={profile.category} onChange={(e) => saveProfile({ category: e.target.value })}>
              {PROVIDER_CATEGORIES.map((kind) => (
                <option key={kind.id} value={kind.id}>
                  {kind.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Téléphone">
            <Input value={profile.phone || ''} onChange={(e) => saveProfile({ phone: e.target.value })} />
          </Field>
          <Field label="Ville">
            <Input value={profile.city || ''} onChange={(e) => saveProfile({ city: e.target.value })} />
          </Field>
          <Field label="Site web" className="sm:col-span-2">
            <Input value={profile.website || ''} onChange={(e) => saveProfile({ website: e.target.value })} placeholder="https://" />
          </Field>
        </div>
      </Card>
      )}

      <Card className="p-6">
        <h3 className="mb-5 border-b border-line pb-4 text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
          Données personnelles
        </h3>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-line px-4 py-3">
            <div>
              <p className="text-[0.9rem] font-semibold">Exporter mes données</p>
              <p className="text-[0.78rem] text-muted">Export JSON des données de mariage et du profil accessibles au compte. L’export des espaces reste à compléter.</p>
            </div>
            <Button variant="outline" size="sm" onClick={exportData} loading={exporting} icon={<Download size={13} />}>
              Exporter
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border border-line px-4 py-3">
            <div>
              <p className="text-[0.9rem] font-semibold">Réinitialiser mon mot de passe</p>
              <p className="text-[0.78rem] text-muted">Un e-mail de récupération vous est envoyé.</p>
            </div>
            <Button variant="outline" size="sm" onClick={resetPassword}>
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
            {confirm ? (
              <div className="flex gap-2">
                <Button size="sm" variant="danger" onClick={deleteAccount} loading={busy} icon={<Trash2 size={13} />}>
                  Confirmer
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>
                  Annuler
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setConfirm(true)}>
                Supprimer
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

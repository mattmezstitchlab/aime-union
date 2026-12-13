import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Copy, ExternalLink, Plus, UserPlus } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { UNIVERSES } from '../lib/universes';
import { modelsFor } from '../../api/_universes.js';
import OneModels from './OneModels';
import { Badge, Button, Card, Field, Input, Modal, Select, useToast } from '../components/ui';

/**
 * « Mes espaces » — page centrale : espaces possédés ou rejoints, création,
 * changement d’espace actif, invitation d’un collaborateur.
 */
export default function MySpaces({ compact = false }: { compact?: boolean }) {
  const { data, loading, activeSpace, setActiveSpace, createSpace, invite } = useSpaces();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const from = params.get('univers') || '';
  const initial = modelsFor(from).find((item) => item.id === params.get('modele'));
  const [open, setOpen] = useState(Boolean(initial));
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ title: '', universe: initial ? from : 'portefeuille', organization_id: '' });
  const [model, selectModel] = useState(initial?.id || '');
  const [inviteForm, setInviteForm] = useState({ email: '', scope: 'view' });
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const spaces = [...(data?.workspaces || []), ...(data?.joinedWorkspaces || [])];

  const closeCreation = () => {
    setOpen(false);
    selectModel('');
    setError(null);
    if (initial) {
      const next = new URLSearchParams(params);
      next.delete('univers');
      next.delete('modele');
      setParams(next, { replace: true });
    }
  };

  const create = async () => {
    if (!form.title.trim()) {
      setError('Donnez un nom à votre espace.');
      return;
    }
    setSaving(true);
    try {
      await createSpace({
        title: form.title,
        universe: form.universe,
        template_id: model || undefined,
        organization_id: form.organization_id || null,
      });
      closeCreation();
      setForm({ title: '', universe: 'portefeuille', organization_id: '' });
      toast(model ? 'Espace créé avec son modèle en brouillon.' : 'Espace créé — vous pouvez le publier quand vous le souhaitez.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Création impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const sendInvite = async () => {
    if (!activeSpace) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inviteForm.email.trim())) {
      setError('Adresse e-mail invalide.');
      return;
    }
    setSaving(true);
    try {
      const result = await invite({
        workspace_id: activeSpace.id,
        email: inviteForm.email.trim(),
        scope: inviteForm.scope,
      });
      setInviteLink(`${window.location.origin}${result.url}`);
      toast('Invitation prête à partager.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Invitation impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {!compact && (
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
          <div>
            <p className="index-tag mb-3">[{String(spaces.length).padStart(2, '0')}]</p>
            <h2 className="text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
              Mes espaces
            </h2>
            <p className="mt-3 max-w-xl text-[0.9rem] leading-relaxed text-muted">
              Une seule identité, plusieurs espaces. L’espace actif détermine les instruments visibles
              et les univers disponibles.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeSpace && (
              <Button variant="outline" size="sm" onClick={() => setInviteOpen(true)} icon={<UserPlus size={13} />}>
                Inviter un collaborateur
              </Button>
            )}
            <Button size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
              Créer un espace
            </Button>
          </div>
        </div>
      )}

      {compact && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[1.6rem] font-extrabold uppercase leading-[0.95] tracking-[-0.04em]">Mes espaces</h2>
          <div className="flex flex-wrap gap-2">
            {activeSpace && (
              <Button variant="outline" size="sm" onClick={() => setInviteOpen(true)} icon={<UserPlus size={13} />}>
                Inviter
              </Button>
            )}
            <Button size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
              Créer
            </Button>
          </div>
        </div>
      )}

      {loading && <p className="text-sm text-muted">Chargement…</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {spaces.map((space) => {
          const universe = UNIVERSES.find((item) => item.id === space.universe);
          return (
            <Card key={space.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[1.05rem] font-bold uppercase tracking-[-0.02em]">{space.title}</p>
                  <p className="mt-1 text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                    {universe?.label || space.universe}
                    {space.organization_id ? ' · organisation' : ''}
                  </p>
                </div>
                <Badge tone={space.id === activeSpace?.id ? 'clay' : 'neutral'}>
                  {space.id === activeSpace?.id ? 'Actif' : space.published ? 'Publié' : 'Brouillon'}
                </Badge>
              </div>
              <p className="mt-4 flex-1 border-t border-line pt-4 text-[0.78rem] text-muted">
                {space.instruments.length} instruments · {Object.keys(space.vocabulary || {}).length} termes
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {space.id !== activeSpace?.id && (
                  <Button size="sm" variant="outline" onClick={() => setActiveSpace(space.id)}>
                    Activer
                  </Button>
                )}
                <Link to="/pro" onClick={() => setActiveSpace(space.id)}>
                  <Button size="sm" variant="outline">
                    Ouvrir
                  </Button>
                </Link>
                {universe?.workshop.some((item) => item.route === '/pro/mini-site') && (
                  <Link to="/pro/mini-site" onClick={() => setActiveSpace(space.id)} className="inline-flex items-center border border-line px-3 py-2 text-[0.66rem] font-semibold uppercase tracking-widest hover:bg-sand">
                    Éditer la vitrine
                  </Link>
                )}
                {space.published && (
                  <Link to={`/u/${space.slug}`} target="_blank">
                    <Button size="sm" variant="outline" icon={<ExternalLink size={13} />}>
                      Vitrine
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          );
        })}

        {!loading && spaces.length === 0 && (
          <Card className="col-span-full px-6 py-12 text-center text-[0.88rem] text-muted">
            Aucun espace : créez le premier, choisissez son univers, puis publiez votre vitrine.
          </Card>
        )}
      </div>

      <Modal open={open} onClose={() => !saving && closeCreation()} title="Créer un espace">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de l’espace" error={error} className="sm:col-span-2">
            <Input
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setError(null);
              }}
              placeholder="Studio Lumière"
            />
          </Field>
          <Field label="Univers">
            <Select value={form.universe} onChange={(e) => { setForm({ ...form, universe: e.target.value }); selectModel(''); }}>
              {UNIVERSES.map((universe) => (
                <option key={universe.id} value={universe.id}>
                  {universe.label}
                  {universe.status !== 'operational' ? ' (en préparation)' : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Organisation">
            <Select
              value={form.organization_id}
              onChange={(e) => setForm({ ...form, organization_id: e.target.value })}
            >
              <option value="">Personne seule</option>
              {(data?.organizations || []).map((organization) => (
                <option key={organization.id} value={organization.id}>
                  {organization.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <OneModels universe={form.universe} value={model} onChange={selectModel} />
          {model && <p className="mt-2 text-xs text-ink2">Le modèle sera copié dans cet espace, sans mise en ligne.</p>}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" disabled={saving} onClick={closeCreation}>
            Annuler
          </Button>
          <Button onClick={create} loading={saving}>
            Créer l’espace
          </Button>
        </div>
      </Modal>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Inviter un collaborateur">
        <div className="space-y-4">
          {inviteLink ? (
            <>
              <p className="text-[0.9rem] leading-relaxed text-muted">
                Lien d’invitation sécurisé, révocable et limité à l’espace « {activeSpace?.title} ».
              </p>
              <code className="block break-all border border-line bg-ivory p-3 text-[0.76rem]">{inviteLink}</code>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={async () => {
                    await navigator.clipboard.writeText(inviteLink);
                    toast('Lien copié.');
                  }}
                  icon={<Copy size={14} />}
                >
                  Copier
                </Button>
                <Button variant="outline" onClick={() => setInviteLink(null)}>
                  Inviter quelqu’un d’autre
                </Button>
              </div>
            </>
          ) : (
            <>
              <Field label="E-mail du collaborateur" error={error}>
                <Input
                  type="email"
                  value={inviteForm.email}
                  onChange={(e) => {
                    setInviteForm({ ...inviteForm, email: e.target.value });
                    setError(null);
                  }}
                  placeholder="collaborateur@exemple.fr"
                />
              </Field>
              <Field label="Permission">
                <Select
                  value={inviteForm.scope}
                  onChange={(e) => setInviteForm({ ...inviteForm, scope: e.target.value })}
                >
                  <option value="view">Consulter</option>
                  <option value="contribute">Contribuer</option>
                  <option value="manage">Administrer</option>
                </Select>
              </Field>
              <Button onClick={sendInvite} loading={saving} icon={<UserPlus size={14} />}>
                Créer l’invitation
              </Button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

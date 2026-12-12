import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Link2, Plus, Sparkles, UserPlus } from 'lucide-react';
import { apiGet, apiSend } from '../../lib/api';
import { ACTIVITY_KINDS, RELATION_TYPES, UNIVERSES } from '../../lib/universes';
import { Badge, Button, Card, Field, Input, Modal, Select, Textarea, useToast } from '../../components/ui';

interface EcosystemPayload {
  identity: { id: number; display_name: string; headline: string | null; city: string | null; bio: string | null };
  organizations: { id: number; name: string; kind: string; universe: string; city: string | null }[];
  activities: { id: number; kind: string; title: string; summary: string | null; universe: string; is_primary: boolean }[];
  workspaces: {
    id: number;
    slug: string;
    title: string;
    universe: string;
    published: boolean;
    instruments: string[];
    vocabulary: Record<string, string>;
  }[];
  relations: {
    id: number;
    from_type: string;
    from_id: number;
    to_type: string;
    to_id: number;
    relation: string;
    status: string;
  }[];
}

export default function ProEspaces() {
  const { toast } = useToast();
  const [data, setData] = useState<EcosystemPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', universe: 'portefeuille', activity_id: '', organization_id: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const payload = await apiGet<EcosystemPayload>('/api/universe');
      setData(payload);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Chargement impossible.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const createWorkspace = async () => {
    if (!form.title.trim()) {
      setError('Donnez un nom à votre espace.');
      return;
    }
    setSaving(true);
    try {
      await apiSend('/api/universe', 'POST', {
        action: 'workspace',
        title: form.title,
        universe: form.universe,
        activity_id: form.activity_id || null,
        organization_id: form.organization_id || null,
      });
      setOpen(false);
      setForm({ title: '', universe: 'portefeuille', activity_id: '', organization_id: '' });
      await load();
      toast('Espace créé.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Création impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (id: number, published: boolean) => {
    try {
      await apiSend('/api/universe', 'POST', { action: 'workspace', id, patch: { published: !published } });
      await load();
      toast(published ? 'Espace dépublié.' : 'Espace publié.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }
  };

  if (loading || !data) {
    return <p className="py-16 text-center text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-muted">Chargement…</p>;
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[0.9rem] leading-relaxed text-muted">
          Une identité personnelle, plusieurs espaces de travail indépendants. Chaque espace possède son
          univers, ses instruments, son vocabulaire et son adresse publique.
        </p>
        <Button size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
          Créer un espace
        </Button>
      </div>

      <section className="grid border-t border-line sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Identité', value: data.identity.display_name || '—' },
          { label: 'Espaces', value: data.workspaces.length },
          { label: 'Activités', value: data.activities.length },
          { label: 'Relations', value: data.relations.length },
        ].map((item) => (
          <div key={item.label} className="border-b border-r border-line px-5 py-5 last:border-r-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">{item.label}</p>
            <p className="mt-2.5 truncate text-[1.3rem] font-extrabold leading-none tracking-[-0.04em]">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-5 border-b border-line pb-4 text-[1.1rem] font-extrabold uppercase tracking-[-0.03em]">
            Mes espaces
          </h3>
          {data.workspaces.length === 0 ? (
            <p className="text-[0.88rem] text-muted">Aucun espace pour le moment.</p>
          ) : (
            <ul className="space-y-4">
              {data.workspaces.map((workspace) => (
                <li key={workspace.id} className="border border-line p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[1rem] font-bold uppercase tracking-[-0.02em]">{workspace.title}</p>
                      <p className="mt-1 text-[0.74rem] uppercase tracking-[0.14em] text-muted">
                        {UNIVERSES.find((universe) => universe.id === workspace.universe)?.label || workspace.universe}
                      </p>
                    </div>
                    <Badge tone={workspace.published ? 'sage' : 'neutral'}>
                      {workspace.published ? 'Publié' : 'Brouillon'}
                    </Badge>
                  </div>
                  <p className="mt-3 text-[0.78rem] text-muted">
                    {workspace.instruments.length} instruments ·{' '}
                    {Object.keys(workspace.vocabulary || {}).length} termes personnalisés
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => togglePublish(workspace.id, workspace.published)}>
                      {workspace.published ? 'Dépublier' : 'Publier'}
                    </Button>
                    {workspace.published && (
                      <Link to={`/u/${workspace.slug}`} target="_blank">
                        <Button size="sm" variant="outline" icon={<ExternalLink size={13} />}>
                          Ouvrir
                        </Button>
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-5">
          <Card className="p-6">
            <h3 className="mb-5 border-b border-line pb-4 text-[1.1rem] font-extrabold uppercase tracking-[-0.03em]">
              Mes activités
            </h3>
            <p className="mb-4 text-[0.82rem] text-muted">
              Une personne peut exercer plusieurs activités : artiste, artisan, traiteur, organisateur…
            </p>
            {data.activities.length === 0 ? (
              <p className="text-[0.88rem] text-muted">Aucune activité déclarée.</p>
            ) : (
              <ul className="space-y-2">
                {data.activities.map((activity) => (
                  <li key={activity.id} className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                    <div>
                      <p className="text-[0.9rem] font-semibold">{activity.title}</p>
                      <p className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                        {ACTIVITY_KINDS.find((kind) => kind.id === activity.kind)?.label || activity.kind}
                      </p>
                    </div>
                    {activity.is_primary && <Badge tone="clay">Principale</Badge>}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="mb-5 border-b border-line pb-4 text-[1.1rem] font-extrabold uppercase tracking-[-0.03em]">
              Organisations & relations
            </h3>
            {data.organizations.length === 0 ? (
              <p className="text-[0.88rem] text-muted">Aucune organisation.</p>
            ) : (
              <ul className="space-y-2">
                {data.organizations.map((organization) => (
                  <li key={organization.id} className="flex items-center gap-3 border-b border-line py-2.5">
                    <Building2 size={15} className="text-muted" />
                    <div>
                      <p className="text-[0.9rem] font-semibold">{organization.name}</p>
                      <p className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                        {organization.kind}
                        {organization.city ? ` · ${organization.city}` : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {data.relations.length > 0 && (
              <ul className="mt-5 space-y-2 border-t border-line pt-4">
                {data.relations.map((relation) => (
                  <li key={relation.id} className="flex items-center gap-3 border-b border-line py-2.5">
                    <Link2 size={15} className="text-muted" />
                    <p className="text-[0.86rem]">
                      {RELATION_TYPES.find((type) => type.id === relation.relation)?.label || relation.relation}
                      <span className="ml-2 text-[0.72rem] text-muted">
                        {relation.from_type} → {relation.to_type}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>

      <div className="flex items-start gap-3 border border-dashed border-line px-5 py-4">
        <Sparkles size={16} className="mt-0.5 shrink-0 text-clay" />
        <p className="text-[0.84rem] leading-relaxed text-muted">
          Un espace de travail reste disponible après un événement : un prestataire invité à un mariage
          conserve son atelier, ses relations et ses publications. Rien n’est supprimé à la fin d’un
          projet.
        </p>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Créer un espace de travail">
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
            <Select value={form.universe} onChange={(e) => setForm({ ...form, universe: e.target.value })}>
              {UNIVERSES.map((universe) => (
                <option key={universe.id} value={universe.id}>
                  {universe.label}
                  {universe.status !== 'operational' ? ' (en préparation)' : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Activité rattachée">
            <Select
              value={form.activity_id}
              onChange={(e) => setForm({ ...form, activity_id: e.target.value })}
            >
              <option value="">Aucune</option>
              {data.activities.map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {activity.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Organisation" className="sm:col-span-2">
            <Select
              value={form.organization_id}
              onChange={(e) => setForm({ ...form, organization_id: e.target.value })}
            >
              <option value="">Personne seule</option>
              {data.organizations.map((organization) => (
                <option key={organization.id} value={organization.id}>
                  {organization.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={createWorkspace} loading={saving} icon={<UserPlus size={14} />}>
            Créer l’espace
          </Button>
        </div>
      </Modal>
    </div>
  );
}

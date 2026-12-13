import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Palette, Save } from 'lucide-react';
import { usePro } from '../../contexts/ProContext';
import { useSpaces } from '../../contexts/SpacesContext';
import SpaceEditor, { type SpaceBlock } from '../../components/SpaceEditor';
import OneModels from '../../components/OneModels';
import { instantiateModel } from '../../../api/_universes.js';
import { Badge, Button, Card, Field, Input, Select, useToast } from '../../components/ui';

export default function ProMiniSite() {
  const { data, saveProfile } = usePro();
  const { data: spacesData, activeSpace, setActiveSpace, savePublication, updateSpace } = useSpaces();
  const { toast } = useToast();
  const [blocks, setBlocks] = useState<SpaceBlock[]>([]);
  const [model, selectModel] = useState('');
  const [previous, remember] = useState<SpaceBlock[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadedSpace, setLoadedSpace] = useState<number | null>(null);

  const spaces = useMemo(
    () => [...(spacesData?.workspaces || []), ...(spacesData?.joinedWorkspaces || [])],
    [spacesData],
  );

  const vitrine = useMemo(
    () =>
      (spacesData?.publications || []).find(
        (publication) => publication.workspace_id === activeSpace?.id && publication.kind === 'site',
      ),
    [spacesData, activeSpace],
  );

  useEffect(() => {
    if (!activeSpace || loadedSpace === activeSpace.id) return;
    const content = (vitrine?.content || {}) as { blocks?: SpaceBlock[] };
    selectModel('');
    remember(null);
    setBlocks(content.blocks && content.blocks.length ? content.blocks : [{ type: 'hero', title: activeSpace.title }]);
    setLoadedSpace(activeSpace.id);
  }, [activeSpace, vitrine, loadedSpace]);

  const profile = data?.profile;

  const applyModel = () => {
    if (!activeSpace || !model || activeSpace.id !== loadedSpace) return;
    const next = instantiateModel(activeSpace.universe, model, activeSpace.title) as SpaceBlock[] | null;
    if (!next) return;
    const contact = blocks.find((block) => block.type === 'contact');
    remember((original) => original || blocks);
    setBlocks(next.map((block) => block.type === 'contact' && contact ? { ...contact } : block));
    selectModel('');
    toast('Modèle appliqué dans l’éditeur. Aucune publication.', 'info');
  };

  const saveVitrine = async (publish: boolean) => {
    if (!activeSpace || activeSpace.id !== loadedSpace || (!publish && activeSpace.published)) return;
    setSaving(true);
    try {
      await savePublication({
        id: vitrine?.id,
        workspace_id: activeSpace.id,
        title: activeSpace.title,
        kind: 'site',
        content: { blocks },
        visibility: publish ? 'public' : 'workspace',
      });
      if (publish) await updateSpace(activeSpace.id, { published: true });
      remember(null);
      toast(publish ? 'Vitrine enregistrée et publiée.' : 'Brouillon enregistré.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Mini-site</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          La vitrine de mon espace
        </h2>
        <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
          Chaque espace possède sa propre vitrine : textes, images, listes, sections, couleurs. Édition
          visuelle — aucun JSON à écrire.
        </p>
      </div>

      {spaces.length === 0 ? (
        <Card className="px-6 py-12 text-center text-[0.88rem] text-muted">
          Créez d’abord un espace de travail depuis « Espaces ».
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
          <aside>
            <Card className="p-4">
              <p className="mb-3 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">
                Espaces
              </p>
              <ul className="space-y-1">
                {spaces.map((space) => (
                  <li key={space.id}>
                    <button
                      onClick={() => setActiveSpace(space.id)}
                      className={`w-full px-3 py-2.5 text-left text-[0.8rem] transition-colors ${
                        activeSpace?.id === space.id ? 'bg-ink text-white' : 'text-ink2 hover:bg-sand'
                      }`}
                    >
                      <span className="block truncate font-semibold">{space.title}</span>
                      <span className="block truncate text-[0.66rem] uppercase tracking-[0.12em] opacity-70">
                        {space.universe}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            {activeSpace && (
              <Card className="mt-4 p-4">
                <p className="mb-3 flex items-center gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">
                  <Palette size={13} /> Identité
                </p>
                <div className="space-y-3">
                  <Field label="Couleur d’accent">
                    <input
                      type="color"
                      value={(activeSpace.branding?.accent as string) || '#0a0a0a'}
                      onChange={(e) =>
                        updateSpace(activeSpace.id, {
                          branding: { ...activeSpace.branding, accent: e.target.value },
                        })
                      }
                      className="h-9 w-full cursor-pointer border border-line bg-white p-1"
                    />
                  </Field>
                  <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
                    <span className="text-[0.75rem] text-muted">Publication</span>
                    <Badge tone={activeSpace.published ? 'sage' : 'neutral'}>
                      {activeSpace.published ? 'En ligne' : 'Brouillon'}
                    </Badge>
                  </div>
                  {activeSpace.published && (
                    <a href={`/u/${activeSpace.slug}`} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm" className="w-full" icon={<ExternalLink size={13} />}>
                        Voir la vitrine
                      </Button>
                    </a>
                  )}
                </div>
              </Card>
            )}
          </aside>

          <div>
            <Card className="p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <h3 className="text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
                  {activeSpace?.title || 'Vitrine'}
                </h3>
                {activeSpace && !activeSpace.published && (
                  <Button size="sm" variant="outline" onClick={() => saveVitrine(false)} disabled={saving}>
                    Enregistrer le brouillon
                  </Button>
                )}
                {activeSpace?.universe !== 'personnel' && <Button size="sm" onClick={() => saveVitrine(true)} loading={saving} icon={<Save size={13} />}>
                  Enregistrer & publier
                </Button>}
              </div>
              {activeSpace && activeSpace.id === loadedSpace && (
                <div className="mb-5 space-y-3 bg-sand p-4">
                  <OneModels universe={activeSpace.universe} value={model} onChange={selectModel} empty="Garder mes blocs" />
                  {model && <p className="text-xs leading-relaxed text-ink2">Le modèle remplace les blocs dans l’éditeur, sauf vos coordonnées. Rien n’est publié sans enregistrement.</p>}
                  {(model || previous) && <div className="flex flex-wrap gap-2">
                    {model && <Button size="sm" onClick={applyModel} disabled={saving}>Appliquer le modèle</Button>}
                    {previous && <Button size="sm" disabled={saving} variant="outline" onClick={() => { setBlocks(previous); remember(null); selectModel(''); }}>Annuler le remplacement</Button>}
                  </div>}
                </div>
              )}
              <SpaceEditor blocks={blocks} onChange={setBlocks} />
            </Card>
          </div>
        </div>
      )}

      {profile && (
      <Card className="p-6">
        <h3 className="mb-5 border-b border-line pb-4 text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
          Ma vitrine professionnelle (profil)
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de la structure">
            <Input
              value={profile.business_name}
              onChange={(e) => saveProfile({ business_name: e.target.value })}
            />
          </Field>
          <Field label="Ville">
            <Input value={profile.city || ''} onChange={(e) => saveProfile({ city: e.target.value })} />
          </Field>
          <Field label="Bio" className="sm:col-span-2">
            <TextareaCompact value={profile.bio || ''} onChange={(value) => saveProfile({ bio: value })} />
          </Field>
        </div>
      </Card>
      )}
    </div>
  );
}

function TextareaCompact({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={4}
      className="w-full rounded-none border border-line bg-white px-3.5 py-2 text-sm leading-relaxed outline-none focus:border-clay"
    />
  );
}

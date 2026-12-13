import PrivateMediaImage from '../../components/PrivateMediaImage';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  ImagePlus,
  Monitor,
  Palette,
  Smartphone,
  Trash2,
  Type,
} from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import { apiSend, uploadFile } from '../../lib/api';
import type { Section } from '../../lib/types';
import { BODY_FONTS, DISPLAY_FONTS, THEMES, getTheme } from '../../lib/themes';
import SiteRenderer from '../../components/SiteRenderer';
import ContentEditor from '../../components/ContentEditor';
import { Badge, Button, Input, Select, useToast } from '../../components/ui';
import EditorToolbar,{useDraftGuard} from '../../components/EditorToolbar';
import {draftState} from '../../lib/editorState';

type Tab = 'contenu' | 'theme' | 'medias';

export default function Editor() {
  const { bundle, wedding, refresh } = useStudio();
  const { toast } = useToast();
  const [draft, setDraft] = useState<Section[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>('contenu');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [themeSaving,setThemeSaving]=useState(false);
  const [uploading, setUploading] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [height, setHeight] = useState(700);

  useEffect(() => {
    if (!bundle) return;
    setDraft(bundle.sections.map((section) => ({ ...section, content: { ...section.content } })));
    setSelectedId((prev) => prev ?? bundle.sections[0]?.id ?? null);
  }, [bundle]);

  const selected = useMemo(() => draft.find((s) => s.id === selectedId) || null, [draft, selectedId]);

  useEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner) return;
    const update = () => {
      const target = device === 'mobile' ? 390 : 1280;
      const next = Math.min(1, frame.clientWidth / target);
      setScale(next);
      setHeight(inner.scrollHeight * next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(inner);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [device, draft, bundle]);

  const sectionDirty=!!bundle&&draft.some(section=>JSON.stringify(bundle.sections.find(o=>o.id===section.id))!==JSON.stringify(section));
  useDraftGuard(sectionDirty);
  if (!bundle || !wedding) return null;

  const updateSelected = (patch: Partial<Section>) => {
    setDraft((prev) => prev.map((section) => (section.id === selectedId ? { ...section, ...patch } : section)));
  };

  const move = (id: number, direction: -1 | 1) => {
    setDraft((prev) => {
      const sorted = [...prev].sort((a, b) => a.sort_order - b.sort_order);
      const index = sorted.findIndex((s) => s.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= sorted.length) return prev;
      const copy = [...sorted];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy.map((section, position) => ({ ...section, sort_order: position + 1 }));
    });
  };

  const save = async () => {
    if (!bundle||saving||themeSaving||uploading) return;
    const dirty = draft.filter((section) => {
      const original = bundle.sections.find((o) => o.id === section.id);
      return original ? JSON.stringify(original) !== JSON.stringify(section) : true;
    });
    if (dirty.length === 0) {
      toast('Aucune modification en attente.', 'info');
      return;
    }
    setSaving(true);
    try {
      for (const section of dirty) {
        await apiSend('/api/studio', 'PUT', {
          resource: 'sections',
          id: section.id,
          weddingId: wedding.id,
          data: {
            label: section.label,
            enabled: section.enabled,
            sort_order: section.sort_order,
            content: section.content,
          },
        });
      }
      await refresh();
      toast(`${dirty.length} section${dirty.length > 1 ? 's' : ''} enregistrée${dirty.length > 1 ? 's' : ''}.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveTheme = async (patch: Partial<typeof wedding>) => {
    if(sectionDirty||saving||themeSaving){toast('Enregistrez d’abord les modifications des sections.','info');return;}
    setThemeSaving(true);
    try {
      await apiSend('/api/studio', 'PUT', {
        resource: 'wedding',
        id: wedding.id,
        weddingId: wedding.id,
        data: patch,
      });
      await refresh();
      toast('Thème mis à jour.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    } finally {setThemeSaving(false);}
  };

  const uploadTo = async (file: File | undefined, apply: (url: string) => void) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file);
      apply(url);
      toast('Image téléversée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Téléversement impossible.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const gallerySection = draft.find((s) => s.section_key === 'gallery');
  const galleryImages = ((gallerySection?.content.images as unknown as { url: string; caption?: string }[]) || []);

  return (
    <div className="space-y-5">
      <EditorToolbar title="Mini-site mariage" state={draftState({busy:saving||themeSaving,dirty:sectionDirty,saved:true})} onSave={save} canSave={sectionDirty&&!uploading&&!themeSaving} description="Sections : sauvegarde volontaire. Thème : enregistrement direct."/>
      {sectionDirty&&<p role="status" className="text-xs text-muted">Enregistrez les sections avant de modifier le thème ou la couverture.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['contenu', 'theme', 'medias'] as Tab[]).map((item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`rounded-none px-4 py-2 text-[0.78rem] uppercase tracking-[0.14em] transition-colors ${
                tab === item ? 'bg-night text-white' : 'border border-line bg-white text-ink2 hover:border-clay'
              }`}
            >
              {item === 'contenu' ? 'Contenu' : item === 'theme' ? 'Thème' : 'Médias'}
            </button>
          ))}
          <span className="hidden items-center gap-1.5 rounded-none border border-line bg-white px-3 py-2 text-[0.75rem] text-muted sm:inline-flex">
            {device === 'desktop' ? <Monitor size={14} /> : <Smartphone size={14} />}
            {device === 'desktop' ? '1280 px' : '390 px'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-none border border-line">
            <button
              onClick={() => setDevice('desktop')}
              className={`grid h-9 w-9 place-items-center ${device === 'desktop' ? 'bg-sand text-ink' : 'bg-white text-muted'}`}
              aria-label="Vue ordinateur"
            >
              <Monitor size={15} />
            </button>
            <button
              onClick={() => setDevice('mobile')}
              className={`grid h-9 w-9 place-items-center ${device === 'mobile' ? 'bg-sand text-ink' : 'bg-white text-muted'}`}
              aria-label="Vue mobile"
            >
              <Smartphone size={15} />
            </button>
          </div>

        </div>
      </div>

      <fieldset disabled={saving||themeSaving||uploading} className="min-w-0 grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)_360px]">
        {/* Liste des sections */}
        <aside className="order-2 xl:order-1">
          <div className="rounded-none border border-line bg-white">
            <p className="border-b border-line px-4 py-3 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
              Sections
            </p>
            <ul className="max-h-[560px] overflow-y-auto">
              {[...draft]
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((section) => (
                  <li key={section.id}>
                    <button
                      onClick={() => setSelectedId(section.id)}
                      className={`flex w-full items-center justify-between gap-2 border-b border-line/60 px-4 py-3 text-left transition-colors ${
                        selectedId === section.id ? 'bg-sand' : 'hover:bg-ivory'
                      }`}
                    >
                      <span className="truncate text-[0.85rem]">{section.label}</span>
                      {section.enabled ? (
                        <span className="h-1.5 w-1.5 shrink-0 bg-ink" />
                      ) : (
                        <span className="h-1.5 w-1.5 shrink-0 border border-line" />
                      )}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        </aside>

        {/* Aperçu */}
        <section className="order-1 xl:order-2">
          <div className="rounded-none border border-line bg-white p-3">
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.16em] text-muted">
                <Eye size={14} /> Aperçu en direct
              </span>
              <span className="text-[0.7rem] text-muted">{Math.round(scale * 100)} %</span>
            </div>
            <div
              ref={frameRef}
              className="dotted-grid overflow-hidden rounded-none border border-line bg-ivory"
              style={{ height: Math.min(height + 40, 1400) }}
            >
              <div
                ref={innerRef}
                style={{
                  width: device === 'mobile' ? 390 : 1280,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }}
              >
                <SiteRenderer
                  wedding={wedding}
                  sections={draft}
                  schedule={bundle.schedule}
                  faqs={bundle.faqs}
                  preview
                />
              </div>
            </div>
          </div>
        </section>

        {/* Inspecteur */}
        <aside className="order-3">
          <div className="rounded-none border border-line bg-white">
            {tab === 'contenu' && selected && (
              <div className="max-h-[760px] overflow-y-auto p-5">
                <div className="mb-5">
                  <Badge tone="clay">{selected.section_key}</Badge>
                  <Input
                    value={selected.label}
                    onChange={(e) => updateSelected({ label: e.target.value })}
                    className="mt-3"
                    placeholder="Nom de la section"
                  />
                </div>

                <label className="mb-5 flex items-center justify-between gap-4 rounded-none border border-line px-3.5 py-2.5">
                  <span className="text-[0.8rem] text-ink2">Section visible sur le site</span>
                  <button
                    onClick={() => updateSelected({ enabled: !selected.enabled })}
                    className={`relative h-6 w-11 rounded-full border transition-colors ${
                      selected.enabled ? 'border-clay bg-clay' : 'border-line bg-sand'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 rounded-full bg-white shadow transition-all ${
                        selected.enabled ? 'left-[1.35rem]' : 'left-0.5'
                      }`}
                      style={{ height: '1.05rem', width: '1.05rem' }}
                    />
                  </button>
                </label>

                <div className="mb-5 flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => move(selected.id, -1)} icon={<ChevronUp size={13} />}>
                    Monter
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => move(selected.id, 1)} icon={<ChevronDown size={13} />}>
                    Descendre
                  </Button>
                </div>

                <ContentEditor
                  content={selected.content}
                  onChange={(content) => updateSelected({ content })}
                />
              </div>
            )}

            {tab === 'contenu' && !selected && (
              <p className="p-6 text-sm text-muted">Sélectionnez une section à gauche pour la modifier.</p>
            )}

            {tab === 'theme' && (
              <div className="max-h-[760px] space-y-7 overflow-y-auto p-5">
                <div>
                  <p className="mb-3 flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
                    <Palette size={14} /> Direction artistique
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        disabled={sectionDirty}
                        onClick={() => saveTheme({ theme: theme.id })}
                        className={`overflow-hidden rounded-none border text-left transition-all ${
                          wedding.theme === theme.id ? 'border-clay ring-1 ring-clay' : 'border-line hover:border-clay/60'
                        }`}
                      >
                        <span
                          className="block h-12 w-full"
                          style={{ background: `linear-gradient(135deg, ${theme.bg} 0%, ${theme.bg} 50%, ${theme.accent} 50%)` }}
                        />
                        <span className="block px-3 py-2 text-[0.76rem]">{theme.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <span className="mb-1.5 block text-[0.68rem] uppercase tracking-[0.16em] text-ink2">
                      Couleur d’accent
                    </span>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        disabled={sectionDirty}
                        value={wedding.accent || getTheme(wedding.theme).accent}
                        onChange={(e) => saveTheme({ accent: e.target.value })}
                        className="h-10 w-14 cursor-pointer rounded-none border border-line bg-white p-1"
                      />
                      <Input
                        disabled={sectionDirty}
                        value={wedding.accent || ''}
                        onChange={(e) => saveTheme({ accent: e.target.value })}
                        className="font-mono text-xs"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[0.68rem] uppercase tracking-[0.16em] text-ink2">
                      Police des titres
                    </span>
                    <Select
                      disabled={sectionDirty}
                        value={wedding.display_font || getTheme(wedding.theme).display}
                      onChange={(e) => saveTheme({ display_font: e.target.value })}
                    >
                      {DISPLAY_FONTS.map((font) => (
                        <option key={font.id} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </Select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[0.68rem] uppercase tracking-[0.16em] text-ink2">
                      Police du texte
                    </span>
                    <Select
                      disabled={sectionDirty}
                        value={wedding.body_font || getTheme(wedding.theme).body}
                      onChange={(e) => saveTheme({ body_font: e.target.value })}
                    >
                      {BODY_FONTS.map((font) => (
                        <option key={font.id} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </Select>
                  </label>
                </div>

                <p className="rounded-none border border-dashed border-line px-4 py-3 text-[0.78rem] leading-relaxed text-muted">
                  Le thème s’applique à toutes les sections du mini-site : couleurs, typographies et
                  formes des boutons.
                </p>
              </div>
            )}

            {tab === 'medias' && (
              <div className="max-h-[760px] space-y-6 overflow-y-auto p-5">
                <div>
                  <p className="mb-3 text-[0.68rem] uppercase tracking-[0.18em] text-muted">Image de couverture</p>
                  <PrivateMediaImage
                    src={wedding.hero_image || '/images/hero.jpg'}
                    alt=""
                    className="mb-3 h-40 w-full rounded-none border border-line object-cover"
                  />
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-none border border-line bg-white px-3.5 py-2 text-[0.78rem] text-ink transition-colors hover:border-clay hover:text-clay">
                      {uploading ? 'Envoi…' : <ImagePlus size={14} />} Téléverser
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={sectionDirty}
                        onChange={(e) => uploadTo(e.target.files?.[0], (url) => saveTheme({ hero_image: url }))}
                      />
                    </label>
                    <Input
                      disabled={sectionDirty}
                        value={wedding.hero_image || ''}
                      onChange={(e) => saveTheme({ hero_image: e.target.value })}
                      placeholder="/images/hero.jpg"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-[0.68rem] uppercase tracking-[0.18em] text-muted">Galerie photos</p>
                  <div className="grid grid-cols-2 gap-3">
                    {galleryImages.map((image, index) => (
                      <div key={index} className="overflow-hidden rounded-none border border-line">
                        <PrivateMediaImage src={image.url} alt="" className="h-24 w-full object-cover" />
                        <div className="flex items-center justify-between gap-2 p-2">
                          <span className="truncate text-[0.7rem] text-muted">{image.caption || 'Sans légende'}</span>
                          <button
                            onClick={() => {
                              if (!gallerySection) return;
                              const next = galleryImages.filter((_, i) => i !== index);
                              const content = { ...gallerySection.content, images: next };
                              setDraft((prev) =>
                                prev.map((section) =>
                                  section.id === gallerySection.id ? { ...section, content } : section,
                                ),
                              );
                            }}
                            className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-none border border-dashed border-line px-3.5 py-2 text-[0.78rem] text-ink2 transition-colors hover:border-clay hover:text-clay">
                    <ImagePlus size={14} /> Ajouter une photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        uploadTo(e.target.files?.[0], (url) => {
                          if (!gallerySection) return;
                          const content = {
                            ...gallerySection.content,
                            images: [...galleryImages, { url, caption: '' }],
                          };
                          setDraft((prev) =>
                            prev.map((section) =>
                              section.id === gallerySection.id ? { ...section, content } : section,
                            ),
                          );
                        })
                      }
                    />
                  </label>
                </div>

                <div className="rounded-none border border-dashed border-line px-4 py-3 text-[0.78rem] leading-relaxed text-muted">
                  Les images téléversées sont stockées dans votre espace et utilisées uniquement par votre
                  mini-site.
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-none border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
              <Type size={14} /> Astuce
            </p>
            <p className="mt-2 text-[0.8rem] leading-relaxed text-muted">
              Les champs de chaque section sont éditables : les listes (galerie, jalons, blocs pratiques)
              se réorganisent avec les flèches et s’ajoutent d’un clic.
            </p>
          </div>
        </aside>
      </fieldset>
    </div>
  );
}

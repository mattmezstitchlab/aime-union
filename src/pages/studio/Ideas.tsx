import { useMemo, useState } from 'react';
import { ExternalLink, ImagePlus, Lightbulb, Plus, Trash2 } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import { uploadFile } from '../../lib/api';
import { Badge, Button, Card, Field, Input, Modal, Select, Textarea, useToast } from '../../components/ui';

const CATEGORIES = ['Décoration', 'Fleurs', 'Papeterie', 'Menu', 'Photo', 'Robe & costume', 'Voyage', 'Prestation', 'Inspiration'];

const EMPTY = { title: '', category: CATEGORIES[0], url: '', image: '', note: '' };

export default function Ideas() {
  const { bundle, createResource, updateResource, deleteResource } = useStudio();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState('Toutes');

  const inspirations = bundle?.inspirations ?? [];

  const categories = useMemo(() => {
    const list = bundle?.inspirations ?? [];
    return ['Toutes', ...Array.from(new Set(list.map((item) => item.category || 'Inspiration')))];
  }, [bundle]);

  if (!bundle) return null;

  const filtered = filter === 'Toutes' ? inspirations : inspirations.filter((item) => item.category === filter);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file);
      setForm((prev) => ({ ...prev, image: url }));
      toast('Image téléversée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Téléversement impossible.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!form.title.trim()) {
      setError('Donnez un titre à votre idée.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateResource('inspirations', editingId, form);
        toast('Idée mise à jour.');
      } else {
        await createResource('inspirations', form);
        toast('Idée ajoutée au carnet.');
      }
      setForm(EMPTY);
      setOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await deleteResource('inspirations', id);
      toast('Idée supprimée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[0.9rem] leading-relaxed text-muted">
          Votre carnet d’idées : décorations, palette, menu, photo de référence, song de la piste de
          danse… tout ce qui mérite d’être gardé au même endroit.
        </p>
        <Button
          size="sm"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY);
            setError(null);
            setOpen(true);
          }}
          icon={<Plus size={14} />}
        >
          Ajouter une idée
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setFilter(category)}
            className={`rounded-none border px-3.5 py-1.5 text-[0.74rem] uppercase tracking-[0.1em] transition-colors ${
              filter === category
                ? 'border-clay bg-clay text-white'
                : 'border-line bg-white text-ink2 hover:border-clay'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <Lightbulb size={26} className="mb-4 text-clay" />
          <p className="font-display text-[1.4rem]">Votre carnet est vide</p>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Sauvegardez vos inspirations : une photo de nappe, une palette de couleurs, un menu qui
            vous plaisait…
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((idea) => (
            <Card key={idea.id} className="flex flex-col overflow-hidden">
              {idea.image ? (
                <img src={idea.image} alt="" className="h-44 w-full object-cover" />
              ) : (
                <div className="grid h-44 w-full place-items-center bg-sand text-clay">
                  <Lightbulb size={26} strokeWidth={1.4} />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-[1.25rem]">{idea.title}</h3>
                  <Badge tone="neutral">{idea.category}</Badge>
                </div>
                {idea.note && <p className="mt-2 text-[0.85rem] leading-relaxed text-muted">{idea.note}</p>}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-4">
                  {idea.url ? (
                    <a
                      href={idea.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[0.78rem] text-clay hover:underline"
                    >
                      Voir la source <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="text-[0.78rem] text-muted">Pas de lien</span>
                  )}
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditingId(idea.id);
                        setForm({
                          title: idea.title,
                          category: idea.category || CATEGORIES[0],
                          url: idea.url || '',
                          image: idea.image || '',
                          note: idea.note || '',
                        });
                        setError(null);
                        setOpen(true);
                      }}
                      className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-sand hover:text-ink"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => remove(idea.id)}
                      className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Modifier l’idée' : 'Nouvelle idée'}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Titre" error={error} className="sm:col-span-2">
            <Input
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setError(null);
              }}
              placeholder="Nappe lin écru & Bougies"
            />
          </Field>
          <Field label="Catégorie">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Field label="Lien">
            <Input
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://…"
            />
          </Field>
          <Field label="Note" className="sm:col-span-2">
            <Textarea
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              rows={3}
              placeholder="À vérifier avec le traiteur…"
            />
          </Field>
          <Field label="Image" className="sm:col-span-2">
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-none border border-line bg-white px-3.5 py-2 text-[0.78rem] transition-colors hover:border-clay hover:text-clay">
                <ImagePlus size={14} /> {uploading ? 'Envoi…' : 'Téléverser'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => upload(e.target.files?.[0])}
                />
              </label>
              <Input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/images/gallery-1.jpg"
                className="flex-1"
              />
            </div>
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={submit} loading={saving}>
            {editingId ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

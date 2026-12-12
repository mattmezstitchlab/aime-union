import { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, ImagePlus, Loader2, Plus, Trash2 } from 'lucide-react';
import { uploadFile } from '../lib/api';

interface ContentEditorProps {
  content: Record<string, unknown>;
  onChange: (content: Record<string, unknown>) => void;
}

type Dict = Record<string, unknown>;

function isPlainObject(value: unknown): value is Dict {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const LONG_TEXT = /body|text|note|caption|answer|description|story|biograph|accroche/i;

function newItemFrom(template: unknown): Dict {
  if (isPlainObject(template)) {
    const copy: Dict = {};
    Object.entries(template).forEach(([key, value]) => {
      copy[key] = typeof value === 'string' ? '' : Array.isArray(value) ? [] : value;
    });
    return copy;
  }
  return { text: '' };
}

function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadFile(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload impossible.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink2">{label}</span>
      <div className="flex gap-2">
        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/photo.jpg ou https://…"
          className="w-full rounded-none border border-line bg-white px-3 py-2 text-sm outline-none focus:border-clay"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-none border border-line bg-white text-ink2 transition-colors hover:border-clay hover:text-clay"
          title="Téléverser une image"
        >
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {value && (
        <img
          src={value}
          alt=""
          className="h-24 w-full rounded-none border border-line object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      )}
    </div>
  );
}

function ValueField({
  label,
  value,
  onChange,
  onUploadState,
}: {
  label: string;
  value: unknown;
  onChange: (next: unknown) => void;
  onUploadState?: (busy: boolean) => void;
}) {
  if (typeof value === 'boolean') {
    return (
      <div className="flex items-center justify-between gap-4 rounded-none border border-line bg-white px-3.5 py-2.5">
        <span className="text-[0.78rem] text-ink2">{label}</span>
        <button
          type="button"
          onClick={() => onChange(!value)}
          className={`relative h-6 w-11 rounded-full border transition-colors ${
            value ? 'border-clay bg-clay' : 'border-line bg-sand'
          }`}
        >
          <span
            className={`absolute top-0.5 rounded-full bg-white shadow transition-all ${
              value ? 'left-[1.35rem]' : 'left-0.5'
            }`}
            style={{ height: '1.05rem', width: '1.05rem' }}
          />
        </button>
      </div>
    );
  }

  if (typeof value === 'number') {
    return (
      <label className="block">
        <span className="mb-1.5 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink2">{label}</span>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full rounded-none border border-line bg-white px-3.5 py-2 text-sm outline-none focus:border-clay"
        />
      </label>
    );
  }

  if (Array.isArray(value)) {
    const items = value as unknown[];
    const isObjectList = items.length > 0 && isPlainObject(items[0]);

    if (!isObjectList) {
      return (
        <label className="block">
          <span className="mb-1.5 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink2">{label}</span>
          <textarea
            value={items.join('\n')}
            onChange={(e) =>
              onChange(
                e.target.value
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean),
              )
            }
            rows={4}
            className="w-full rounded-none border border-line bg-white px-3.5 py-2 text-sm leading-relaxed outline-none focus:border-clay"
          />
          <span className="mt-1 block text-[0.7rem] text-muted">Une ligne par élément.</span>
        </label>
      );
    }

    return (
      <div className="space-y-3">
        <span className="block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink2">{label}</span>
        {items.map((item, index) => (
          <div key={index} className="rounded-none border border-line bg-white p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[0.68rem] uppercase tracking-[0.14em] text-muted">#{index + 1}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...items];
                    if (index > 0) [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    onChange(next);
                  }}
                  className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-sand hover:text-ink"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...items];
                    if (index < items.length - 1)
                      [next[index + 1], next[index]] = [next[index], next[index + 1]];
                    onChange(next);
                  }}
                  className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-sand hover:text-ink"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((_, i) => i !== index))}
                  className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="space-y-3">
              {Object.entries(item as Dict).map(([key, subValue]) => (
                <ValueField
                  key={key}
                  label={key}
                  value={subValue}
                  onChange={(next) => {
                    const copy = [...items];
                    copy[index] = { ...(copy[index] as Dict), [key]: next };
                    onChange(copy);
                  }}
                  onUploadState={onUploadState}
                />
              ))}
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...items, newItemFrom(items[0])])}
          className="inline-flex items-center gap-1.5 rounded-none border border-dashed border-line px-3 py-2 text-[0.78rem] text-ink2 transition-colors hover:border-clay hover:text-clay"
        >
          <Plus size={14} /> Ajouter
        </button>
      </div>
    );
  }

  if (isPlainObject(value)) {
    return (
      <div className="space-y-3">
        <span className="block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink2">{label}</span>
        {Object.entries(value).map(([key, subValue]) => (
          <ValueField
            key={key}
            label={key}
            value={subValue}
            onChange={(next) => onChange({ ...(value as Dict), [key]: next })}
            onUploadState={onUploadState}
          />
        ))}
      </div>
    );
  }

  const stringValue = String(value ?? '');

  if (/image|photo|url|cover/i.test(label)) {
    return (
      <ImageField
        label={label}
        value={stringValue}
        onChange={(next) => {
          onChange(next);
          onUploadState?.(false);
        }}
      />
    );
  }

  if (LONG_TEXT.test(label) || stringValue.length > 70) {
    return (
      <label className="block">
        <span className="mb-1.5 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink2">{label}</span>
        <textarea
          value={stringValue}
          onChange={(e) => onChange(e.target.value)}
          rows={label.length > 40 ? 4 : 3}
          className="w-full rounded-none border border-line bg-white px-3.5 py-2 text-sm leading-relaxed outline-none focus:border-clay"
        />
      </label>
    );
  }

  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink2">{label}</span>
      <input
        value={stringValue}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-none border border-line bg-white px-3.5 py-2 text-sm outline-none focus:border-clay"
      />
    </label>
  );
}

export default function ContentEditor({ content, onChange }: ContentEditorProps) {
  return (
    <div className="space-y-5">
      {Object.entries(content).map(([key, value]) => (
        <ValueField key={key} label={key} value={value} onChange={(next) => onChange({ ...content, [key]: next })} />
      ))}
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { modelsFor } from '../../api/_universes.js';
import { Field, Select } from './ui';

interface Props {
  universe: string;
  value: string;
  onChange: (id: string) => void;
  empty?: string;
  preview?: boolean;
}

/** Choix explicite : sélectionner ou prévisualiser un modèle ne modifie jamais une publication. */
export default function OneModels({
  universe,
  value,
  onChange,
  empty = 'Composition par défaut',
  preview = true,
}: Props) {
  const options = modelsFor(universe);
  const model = options.find((o) => o.id === value);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = rail.current;
    const selected = list?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (list && selected)
      list.scrollLeft = selected.offsetLeft - (list.clientWidth - selected.offsetWidth) / 2;
  }, [value]);
  if (!options.length) return null;
  return (
    <div className="min-w-0 space-y-3">
      <Field label="Modèle AIME ONE">
        <Select value={model?.id || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">{empty}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </Select>
      </Field>
      {!preview && options.length > 1 && (
        <div
          ref={rail}
          className="relative flex max-w-full snap-x gap-2 overflow-x-auto pb-2"
          aria-label="Aperçus des modèles"
        >
          {options.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.name}
              aria-pressed={value === item.id}
              title={item.name}
              onClick={() => onChange(item.id)}
              className="relative w-32 shrink-0 snap-center border border-line p-1 text-left hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              <img
                className="aspect-video w-full object-cover"
                src={item.cover || '/images/universes/personnalise.jpg'}
                loading="lazy"
                alt=""
              />
              <span className="mt-1.5 block truncate px-1 pb-1 text-xs font-medium">{item.name}</span>
            </button>
          ))}
        </div>
      )}
      {model && (
        <div className="flex items-center gap-3 border border-line p-3">
          {preview && (
            <img
              className="h-20 w-20 shrink-0 object-cover sm:w-28"
              src={model.cover || '/images/universes/personnalise.jpg'}
              alt=""
            />
          )}
          <div className="min-w-0 space-y-1.5">
            <b className="block text-[0.65rem] uppercase tracking-[0.15em]">
              {model.blocks.length} blocs · Démonstration
            </b>
            <p className="text-[0.8rem] leading-snug text-ink2">{model.description}</p>
            {preview && (
              <Link
                className="inline-flex items-center gap-1 border-b text-xs font-semibold"
                to={`/univers/${universe}?modele=${model.id}#modeles`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Aperçu du modèle <ArrowUpRight size={13} />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

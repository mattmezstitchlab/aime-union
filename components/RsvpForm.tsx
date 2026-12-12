import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { apiSend } from '../lib/api';

interface RsvpFormProps {
  slug: string;
  token?: string | null;
  defaultName?: string;
  defaultEmail?: string;
}

const MEALS = [
  { value: '', label: 'Sans préférence' },
  { value: 'Classique', label: 'Menu classique' },
  { value: 'Végétarien', label: 'Végétarien' },
  { value: 'Végan', label: 'Végan' },
  { value: 'Sans gluten', label: 'Sans gluten' },
];

const RESPONSES = [
  { value: 'accepted', label: 'Je serai des deux' },
  { value: 'maybe', label: 'Je dois encore vérifier' },
  { value: 'declined', label: 'Je ne pourrai pas venir' },
];

export default function RsvpForm({ slug, token, defaultName = '', defaultEmail = '' }: RsvpFormProps) {
  const [form, setForm] = useState({
    name: defaultName,
    email: defaultEmail,
    phone: '',
    status: 'accepted',
    party_size: 1,
    meal: '',
    allergies: '',
    song_request: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const set = (key: string, value: unknown) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Merci d’indiquer votre nom.';
    if (!form.email.trim()) next.email = 'Votre e-mail est nécessaire pour confirmer.';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()))
      next.email = 'Cette adresse e-mail semble incomplète.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await apiSend('/api/site', 'POST', { type: 'rsvp', slug, token: token || undefined, ...form });
      setDone(form.name.trim());
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Envoi impossible.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="text-center">
        <div
          className="mx-auto mb-6 grid h-12 w-12 place-items-center border border-ink"
          style={{ color: 'var(--ink)' }}
        >
          <Check size={20} />
        </div>
        <h3 className="text-[1.8rem] font-extrabold uppercase tracking-[-0.04em]">Merci {done} !</h3>
        <p className="mx-auto mt-4 max-w-md text-[0.92rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
          Votre réponse est enregistrée. Vous pouvez la modifier à tout moment en renvoyant le
          formulaire.
        </p>
        <button
          onClick={() => setDone(null)}
          className="mt-7 text-[0.66rem] font-semibold uppercase tracking-[0.16em] underline underline-offset-4"
        >
          Modifier ma réponse
        </button>
      </div>
    );
  }

  const inputStyle = {
    borderColor: 'var(--line)',
    background: 'var(--bg)',
    color: 'var(--ink)',
    borderRadius: 0,
  };

  const labelClass = 'mb-2 block text-[0.6rem] font-semibold uppercase tracking-[0.18em]';

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass} style={{ color: 'var(--muted)' }}>
            Nom complet *
          </span>
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Camille Dupont"
            className="w-full border px-3.5 py-3 text-[0.95rem] outline-none focus:border-ink"
            style={inputStyle}
          />
          {errors.name && <span className="mt-1.5 block text-xs">{errors.name}</span>}
        </label>
        <label className="block">
          <span className={labelClass} style={{ color: 'var(--muted)' }}>
            E-mail *
          </span>
          <input
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="camille@exemple.fr"
            className="w-full border px-3.5 py-3 text-[0.95rem] outline-none focus:border-ink"
            style={inputStyle}
          />
          {errors.email && <span className="mt-1.5 block text-xs">{errors.email}</span>}
        </label>
      </div>

      <div>
        <span className={labelClass} style={{ color: 'var(--muted)' }}>
          Serez-vous des nôtres ?
        </span>
        <div className="grid gap-2 sm:grid-cols-3">
          {RESPONSES.map((response) => (
            <button
              type="button"
              key={response.value}
              onClick={() => set('status', response.value)}
              className="border px-4 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.12em] transition-colors"
              style={{
                borderColor: form.status === response.value ? 'var(--ink)' : 'var(--line)',
                background: form.status === response.value ? 'var(--ink)' : 'var(--bg)',
                color: form.status === response.value ? '#fff' : 'var(--ink)',
              }}
            >
              {response.label}
            </button>
          ))}
        </div>
      </div>

      {form.status !== 'declined' && (
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="block">
            <span className={labelClass} style={{ color: 'var(--muted)' }}>
              Nombre de personnes
            </span>
            <select
              value={form.party_size}
              onChange={(e) => set('party_size', Number(e.target.value))}
              className="w-full border px-3.5 py-3 text-[0.95rem] outline-none"
              style={inputStyle}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} personne{n > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass} style={{ color: 'var(--muted)' }}>
              Repas
            </span>
            <select
              value={form.meal}
              onChange={(e) => set('meal', e.target.value)}
              className="w-full border px-3.5 py-3 text-[0.95rem] outline-none"
              style={inputStyle}
            >
              {MEALS.map((meal) => (
                <option key={meal.value} value={meal.value}>
                  {meal.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass} style={{ color: 'var(--muted)' }}>
              Téléphone
            </span>
            <input
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="06 12 34 56 78"
              className="w-full border px-3.5 py-3 text-[0.95rem] outline-none focus:border-ink"
              style={inputStyle}
            />
          </label>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass} style={{ color: 'var(--muted)' }}>
            Allergies & intolérances
          </span>
          <input
            value={form.allergies}
            onChange={(e) => set('allergies', e.target.value)}
            placeholder="Gluten, fruits à coque…"
            className="w-full border px-3.5 py-3 text-[0.95rem] outline-none focus:border-ink"
            style={inputStyle}
          />
        </label>
        <label className="block">
          <span className={labelClass} style={{ color: 'var(--muted)' }}>
            Votre chanson
          </span>
          <input
            value={form.song_request}
            onChange={(e) => set('song_request', e.target.value)}
            placeholder="Le titre qui vous fera danser"
            className="w-full border px-3.5 py-3 text-[0.95rem] outline-none focus:border-ink"
            style={inputStyle}
          />
        </label>
      </div>

      <label className="block">
        <span className={labelClass} style={{ color: 'var(--muted)' }}>
          Un mot pour les mariés
        </span>
        <textarea
          value={form.message}
          onChange={(e) => set('message', e.target.value)}
          rows={4}
          className="w-full border px-3.5 py-3 text-[0.95rem] leading-relaxed outline-none focus:border-ink"
          style={inputStyle}
        />
      </label>

      {serverError && (
        <p className="border border-ink bg-white px-4 py-3 text-sm">{serverError}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-ink px-6 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#242422] disabled:opacity-60"
      >
        {loading ? <Loader2 size={14} className="mr-2 inline animate-spin" /> : null}
        {loading ? 'Envoi…' : 'Envoyer ma réponse'}
      </button>
    </form>
  );
}

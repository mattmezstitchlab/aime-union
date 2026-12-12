import { useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Check, Loader2 } from 'lucide-react';
import SiteRenderer from '../components/SiteRenderer';
import RsvpForm from '../components/RsvpForm';
import { apiGet, apiSend } from '../lib/api';
import { DEMO_PUBLIC_BUNDLE } from '../lib/demo';
import WeddingExampleInteractions from '../components/WeddingExampleInteractions';
import type { PublicBundle } from '../lib/types';
import { Button, ErrorState, Input, Spinner } from '../components/ui';

export default function PublicSite() {
  const { slug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const inviteToken = searchParams.get('invite') || '';
  const embedMode=searchParams.get('embed');
  const embedded=slug==='demonstration'&&(embedMode==='desktop'||embedMode==='mobile'||embedMode==='mobile-full');
  const [bundle, setBundle] = useState<PublicBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guestbook, setGuestbook] = useState({ author: '', body: '', email: '' });
  const [guestbookState, setGuestbookState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [demo, setDemo] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      if (slug === 'demonstration') {setBundle(DEMO_PUBLIC_BUNDLE);setDemo(true);return;}
      const query = inviteToken
        ? `?slug=${encodeURIComponent(slug)}&invite=${encodeURIComponent(inviteToken)}`
        : `?slug=${encodeURIComponent(slug)}`;
      const data = await apiGet<PublicBundle>(`/api/site${query}`);
      setBundle(data);
      setDemo(false);
    } catch (err) {
      setBundle(null);setDemo(false);
      setError(err instanceof Error ? err.message : 'Mini-site introuvable.');
    } finally {
      setLoading(false);
    }
  }, [slug, inviteToken]);

  useEffect(() => {
    load();
  }, [load]);

  const sendGuestbook = async (event: React.FormEvent) => {
    event.preventDefault();
    if (demo || slug==='demonstration' || !bundle?.publicEnabled || !bundle.wedding.published) return;
    if (!guestbook.author.trim() || !guestbook.body.trim()) {
      setGuestbookState('error');
      return;
    }
    setGuestbookState('sending');
    try {
      await apiSend('/api/site', 'POST', { type: 'message', slug, ...guestbook });
      setGuestbook({ author: '', body: '', email: '' });
      setGuestbookState('sent');
    } catch {
      setGuestbookState('error');
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <Spinner label="Chargement du mini-site…" />
      </div>
    );
  }

  if (error || !bundle) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory p-6">
        <div className="w-full max-w-md text-center">
          <ErrorState message={error || 'Mini-site introuvable.'} onRetry={load} />
          <a href="/" className="mt-6 inline-block text-[0.8rem] uppercase tracking-[0.16em] text-clay">
            Retour à l’atelier
          </a>
        </div>
      </div>
    );
  }

  const guestbookForm = (
    <form onSubmit={sendGuestbook} className="space-y-4">
      {guestbookState === 'sent' ? (
        <div className="flex items-center gap-3 rounded-none border border-sage/40 bg-sage/10 px-5 py-4 text-sm text-sage">
          <Check size={16} /> Merci, votre mot est bien arrivé dans le livre d’or.
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              value={guestbook.author}
              onChange={(e) => setGuestbook({ ...guestbook, author: e.target.value })}
              placeholder="Votre prénom"
              className="bg-white"
            />
            <Input
              value={guestbook.email}
              onChange={(e) => setGuestbook({ ...guestbook, email: e.target.value })}
              placeholder="Votre e-mail (facultatif)"
              className="bg-white"
            />
          </div>
          <textarea
            value={guestbook.body}
            onChange={(e) => setGuestbook({ ...guestbook, body: e.target.value })}
            rows={4}
            placeholder="Votre mot pour les mariés…"
            className="w-full rounded-none border border-line bg-white px-3.5 py-3 text-sm leading-relaxed outline-none focus:border-clay"
          />
          {guestbookState === 'error' && (
            <p className="text-xs text-red-600">Merci d’indiquer votre prénom et un message.</p>
          )}
          <Button type="submit" loading={guestbookState === 'sending'}>
            {guestbookState === 'sending' ? <Loader2 size={14} /> : null}
            Publier mon mot
          </Button>
        </>
      )}
    </form>
  );

  return (
    <div data-union-embedded-example={embedded?embedMode:undefined} className={embedded&&embedMode==='mobile-full'?'union-example-full':undefined}>
      {!demo && (!bundle.wedding.published || !bundle.publicEnabled) && (
        <div className="bg-night px-4 py-2.5 text-center text-[0.72rem] uppercase tracking-[0.18em] text-white/85">
          Mini-site en mode brouillon — visible uniquement par vous
        </div>
      )}
      <SiteRenderer
        demo={demo}
        embedded={embedded}
        wedding={bundle.wedding}
        sections={bundle.sections}
        schedule={bundle.schedule}
        faqs={bundle.faqs}
        rsvpForm={demo ? <WeddingExampleInteractions kind="rsvp"/> : !bundle.publicEnabled || !bundle.wedding.published ? <p className="text-sm">Aperçu privé : les réponses invités ne sont pas ouvertes.</p> :
          <div>
            {bundle.invite && (
              <p className="mb-6 border border-line bg-sand px-4 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.12em]">
                Réponse de {bundle.invite.name} — vous pouvez la modifier à tout moment
              </p>
            )}
            <RsvpForm
              slug={slug}
              token={inviteToken || bundle.invite?.token}
              defaultName={bundle.invite?.name}
              defaultEmail={bundle.invite?.email}
            />
          </div>
        }
        guestbookForm={demo ? <WeddingExampleInteractions kind="guestbook"/> : !bundle.publicEnabled || !bundle.wedding.published ? <p className="text-sm">Livre d’or en aperçu, aucun envoi.</p> : guestbookForm}
      />
    </div>
  );
}

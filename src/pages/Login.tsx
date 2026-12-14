import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import supabase, { isSupabaseConfigured } from '../lib/supabase';
import { googleAuthAvailable, signInWithGoogle } from '../lib/googleAuth';
import { useAuth } from '../contexts/AuthContext';
import { Button, Field, Input } from '../components/ui';
import {safeLocalPath} from '../lib/safeNavigation';

export default function Login() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();
  const requested = params.get('next');
  const from = (location.state as {from?:string}|null)?.from;
  const destination = safeLocalPath(from)||safeLocalPath(requested)||'/espaces';
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (!loading && user) {
    return <Navigate to={destination} replace />;
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    if(!isSupabaseConfigured)return setError('Service de connexion indisponible. Réessayez après rétablissement.');

    if (!email.trim()) return setError('Merci d’indiquer votre adresse e-mail.');
    if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères.');
    if (mode === 'signup' && !fullName.trim()) return setError('Indiquez votre prénom pour personnaliser l’atelier.');

    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo:window.location.origin+'/connexion' },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setInfo('Compte créé. Vérifiez vos e-mails pour confirmer, puis connectez-vous.');
          setMode('signin');
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        if(!data.session)throw Error('Aucune session confirmée. Veuillez réessayer.');
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <img src="/images/ceremony.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(8,8,8,.6),rgba(8,8,8,.22)_50%,rgba(8,8,8,.82))]" />
        <div className="gridlines gridlines-light" />
        <div className="grain" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="text-[1.1rem] font-extrabold uppercase tracking-[-0.03em]">
            Union
          </Link>
          <div>
            <p className="mb-5 text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-white/75">
              Une identité. Plusieurs activités.
            </p>
            <h1 className="max-w-[12ch] text-[3.4rem] font-extrabold uppercase leading-[0.88] tracking-[-0.055em]">
              Tout commence par un lien.
            </h1>
            <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-white/80">
              Retrouvez vos espaces, vos vitrines, vos rendez-vous et vos projets depuis un seul compte.
            </p>
          </div>
          <div className="grid grid-cols-3 border-t border-white/25 pt-6">
            {['Identité', 'Création', 'Organisation'].map((item) => (
              <p key={item} className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-white/60">
                {item}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-white px-5 py-14 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-12 inline-block text-[1.1rem] font-extrabold uppercase tracking-[-0.03em] lg:hidden">
            Union
          </Link>

          <p className="index-tag mb-4">[{mode === 'signin' ? 'CONNEXION' : 'NOUVEAU PROJET'}]</p>
          <h2 className="text-[2.3rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]">
            {mode === 'signin' ? 'Ravi de vous revoir' : 'Créer votre atelier'}
          </h2>
          <p className="mt-4 text-[0.92rem] leading-relaxed text-muted">
            {mode === 'signin'
              ? 'Connectez-vous pour retrouver vos espaces et vos informations personnelles.'
              : 'Créez un compte personnel, puis choisissez les univers adaptés à vos activités.'}
          </p>

          {!isSupabaseConfigured && <div role="alert" className="mt-8 border border-line bg-sand p-5"><p className="font-bold">Connexion momentanément indisponible</p><p className="mt-2 text-sm text-muted">La configuration du service de connexion n’a pas pu être chargée. Aucun compte de remplacement n’est utilisé.</p><Button variant="outline" className="mt-4" onClick={()=>window.location.reload()}>Réessayer</Button></div>}

          <form onSubmit={submit} className="mt-9 space-y-5" noValidate>
            {mode === 'signup' && (
              <Field label="Prénom">
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Votre prénom"
                  autoComplete="given-name"
                />
              </Field>
            )}
            <Field label="Adresse e-mail">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.fr"
                autoComplete="email"
              />
            </Field>
            <Field label="Mot de passe" hint="Au moins 6 caractères.">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
            </Field>

            {error && (
              <p className="border border-ink bg-white px-4 py-3 text-[0.84rem] text-ink">{error}</p>
            )}
            {info && (
              <p className="border border-line bg-sand px-4 py-3 text-[0.84rem] text-ink">{info}</p>
            )}

            <Button
              type="submit"
              size="lg"
              loading={busy}
              disabled={loading || !isSupabaseConfigured}
              className="w-full"
              icon={<ArrowRight size={14} />}
            >
              {mode === 'signin' ? 'Se connecter' : 'Créer mon atelier'}
            </Button>
          </form>

          {isSupabaseConfigured&&googleAuthAvailable()&&<><div className="my-8 flex items-center gap-4 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-muted">
            <span className="h-px flex-1 bg-line" />
            ou
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            onClick={() => signInWithGoogle()}
            disabled={!googleAuthAvailable()}
            className="flex w-full items-center justify-center gap-3 border border-line bg-white px-5 py-3.5 text-[0.85rem] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.5 2.6 30.1 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.4 13.2 17.7 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-2.8-.4-4.1H24v8.5h12.7c-.3 2.1-1.6 5.2-4.7 7.3l7.6 5.9c4.5-4.1 6.9-10.2 6.9-17.6z" />
              <path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A23.9 23.9 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z" />
              <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.6-5.9c-2 1.4-4.8 2.4-7.6 2.4-6.3 0-11.6-3.7-13.6-9.9l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
            Continuer avec Google
          </button></>}

          <button
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin');
              setError(null);
            }}
            className="mt-8 w-full text-center text-[0.82rem] text-muted transition-colors hover:text-ink"
          >
            {mode === 'signin' ? 'Pas encore de compte ? Créer mon atelier' : 'J’ai déjà un compte · Se connecter'}
          </button>


        </div>
      </div>
    </div>
  );
}

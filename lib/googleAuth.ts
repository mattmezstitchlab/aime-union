import supabase from './supabase';

const isMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

export function googleAuthAvailable() {
  return Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
}

/**
 * Connexion Google — OAuth natif Supabase.
 *
 * Aucune dépendance à un proxy externe : le flux est entièrement géré par
 * Supabase (authorization code + PKCE implicite). L utilized callback est
 * l’origine de l’application.
 */
export async function signInWithGoogle() {
  if (!googleAuthAvailable()) {
    console.warn('[google-auth] VITE_GOOGLE_CLIENT_ID manquant.');
    return;
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/connexion` },
  });
  if (error) console.error('[google-auth]', error.message);
}

export async function handleGoogleRedirect() {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  if (!fragment.has('google_auth_popup')) return;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) {
    console.error('[google-auth] redirect sign-in failed:', error?.message);
    return;
  }
  window.close();
}

export { isMobile };

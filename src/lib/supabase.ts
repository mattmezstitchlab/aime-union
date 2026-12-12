import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Client Supabase — tolérant à l’absence de configuration.
 *
 * UNION doit pouvoir démarrer (mode démonstration autonome) sans aucune
 * variable d’environnement : dans ce cas, aucun client valide n’est créé et
 * l’authentification est simplement inerte. Les appelants consultent
 * `isSupabaseConfigured` pour proposer le mode démonstration plutôt que
 * d’échouer.
 */
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const NOT_CONFIGURED = { message: 'Supabase non configuré — mode démonstration.' };

function createFallbackClient(): SupabaseClient {
  const chainable: any = () => chainable;
  chainable.select = () => chainable;
  chainable.insert = () => chainable;
  chainable.update = () => chainable;
  chainable.delete = () => chainable;
  chainable.eq = () => chainable;
  chainable.order = () => chainable;
  chainable.limit = () => chainable;
  chainable.range = () => chainable;
  chainable.single = () => chainable;
  chainable.then = (resolve: any) => resolve({ data: null, error: NOT_CONFIGURED });

  const auth: any = {
    getSession: async () => ({ data: { session: null }, error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    signInWithPassword: async () => ({ data: { user: null, session: null }, error: NOT_CONFIGURED }),
    signUp: async () => ({ data: { user: null, session: null }, error: NOT_CONFIGURED }),
    signInWithOAuth: async () => ({ data: { provider: 'google', url: null }, error: NOT_CONFIGURED }),
    resetPasswordForEmail: async () => ({ data: {}, error: NOT_CONFIGURED }),
    signOut: async () => ({ error: null }),
    setSession: async () => ({ data: { session: null, user: null }, error: NOT_CONFIGURED }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => undefined } },
      error: null,
    }),
  };

  const storage: any = {
    from: () => ({
      upload: async () => ({ data: null, error: NOT_CONFIGURED }),
      getPublicUrl: () => ({ data: { publicUrl: '' } }),
    }),
  };

  return { auth, storage, from: chainable, channel: () => ({ on: () => undefined, subscribe: () => undefined }), removeChannel: () => undefined } as unknown as SupabaseClient;
}

const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : createFallbackClient();

export default supabase;

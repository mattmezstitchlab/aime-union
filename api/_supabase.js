import { createClient } from '@supabase/supabase-js';

let serviceClient = null;
let publicClient = null;

/**
 * Client privilégié (service role). Indispensable pour :
 * - les écritures publiques (RSVP, livre d’or) ;
 * - les opérations d’administration (équipe, prestataires).
 * Aucun repli silencieux sur la clé publique : sans clé, l’appel échoue
 * explicitement plutôt que d’exposer les tables à la clé publique.
 */
export async function getServiceSupabase() {
  if (serviceClient) return serviceClient;
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  try {
    const mod = await import('./_db-client.js');
    if (mod && mod.default) {
      serviceClient = mod.default;
      return serviceClient;
    }
  } catch (err) {
    console.warn('db-client indisponible.', err?.message);
  }
  serviceClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return serviceClient;
}

/**
 * Client « scoped » : la requête est exécutée avec le jeton de l’utilisateur,
 * de sorte que les politiques RLS (`auth.uid()::text = user_id`) s’appliquent
 * en plus des vérifications serveur. C’est le seul client utilisé par les
 * routes authentifiées.
 */
export async function getScopedSupabase(token) {
  if (!token) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}

/**
 * Client public (clé publishable). Autorisé UNIQUEMENT par la route publique
 * du mini-site, et uniquement sur les lignes exposées par les politiques RLS
 * (mariages publiés). Sur une base où RLS n’est pas activé, ce client verrait
 * trop : `probePublicIsolation()` permet de le détecter et de le signaler.
 */
export async function getPublicSupabase() {
  if (publicClient) return publicClient;
  publicClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return publicClient;
}

/**
 * Vérifie que le client public est confiné par les politiques RLS.
 * Retourne true si les tables privées sont invisibles pour la clé publique.
 */
export async function probePublicIsolation() {
  try {
    const db = await getPublicSupabase();
    const { data, error } = await db.from('guests').select('id').limit(1);
    if (error) return true; // refus RLS = bien configuré
    return !data || data.length === 0;
  } catch {
    return false;
  }
}

/** Vérifie le jeton et renvoie l’utilisateur, ou null. */
export async function resolveUser(supabase, token) {
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data || !data.user) return null;
  return data.user;
}

/** Limiteur de débit.best-effort (par instance). */
const buckets = new Map();

export function rateLimit(key, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now - entry.start > windowMs) {
    buckets.set(key, { start: now, count: 1 });
    return { allowed: true, remaining: limit - 1 };
  }
  entry.count += 1;
  if (entry.count > limit) {
    return { allowed: false, remaining: 0 };
  }
  return { allowed: true, remaining: limit - entry.count };
}

export default getServiceSupabase;

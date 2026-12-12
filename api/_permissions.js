import { getScopedSupabase, getServiceSupabase, resolveUser } from './_supabase.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Utilisateur authentifié + client SQL « scoped » (le jetonvoyage dans l’en-tête). */
export async function requireUser(req) {
  const raw = req.headers.authorization || '';
  const token = raw.replace('Bearer ', '').trim();
  if (!token) throw new HttpError(401, 'Session expirée, reconnectez-vous.');
  const db = await getScopedSupabase(token);
  const user = await resolveUser(db, token);
  if (!user) throw new HttpError(401, 'Session expirée, reconnectez-vous.');
  return { user, db, token };
}

/** Client privilégié (service role) — requis pour les écritures publiques. */
export async function serviceClient() {
  const db = await getServiceSupabase();
  if (!db) throw new HttpError(503, 'Configuration serveur incomplète : SUPABASE_SERVICE_ROLE_KEY est requis.');
  return db;
}

/** Membre de l’équipe d’un mariage (null si absent). */
export async function getMembership(db, weddingId, userId) {
  const { data } = await db
    .from('members')
    .select('*')
    .eq('wedding_id', weddingId)
    .eq('user_id', userId)
    .limit(1);
  return data && data[0] ? data[0] : null;
}

/** Le membre doit être l’un des deux mariés du mariage. */
export async function requireOwner(db, weddingId, userId) {
  const member = await getMembership(db, weddingId, userId);
  if (member && member.role === 'owner' && member.status !== 'revoked') return member;

  // Repli : le créateur du mariage (mariages antérieurs au registre de membres).
  const { data } = await db.from('weddings').select('user_id').eq('id', weddingId).limit(1);
  if (data && data[0] && data[0].user_id === userId) {
    return { id: null, wedding_id: weddingId, user_id: userId, role: 'owner', status: 'active' };
  }
  throw new HttpError(403, 'Vous ne’administrez pas ce mariage.');
}

/** Le membre doit être un prestataire invité sur ce mariage. */
export async function requireProvider(db, weddingId, userId) {
  const member = await getMembership(db, weddingId, userId);
  if (!member || member.status === 'revoked') {
    throw new HttpError(403, 'Vous ne faites pas partie de cet espace.');
  }
  return member;
}

/** Mariage d’un membre : le premier mariage autorisé. */
export async function firstOwnedWedding(db, userId) {
  const { data } = await db
    .from('members')
    .select('wedding_id')
    .eq('user_id', userId)
    .neq('status', 'revoked')
    .limit(1);
  return data && data[0] ? data[0].wedding_id : null;
}

/** Nettoie une charge utile publique (jamais d’e-mail ni de donnée sensible). */
export function publicSafeMember(member) {
  if (!member) return null;
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    provider_category: member.provider_category,
    company: member.company,
    status: member.status,
  };
}

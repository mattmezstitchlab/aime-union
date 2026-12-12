import { HttpError } from './_permissions.js';

/**
 * Accès à un espace de travail (workspace).
 *
 * Un accès est la réunion de trois sources, par ordre de force décroissante :
 *  1. la propriété de l’espace (owner_user_id) ;
 *  2. une relation **acceptée** (relations.status = 'active') sur l’organisation
 *     ou sur l’espace ;
 *  3. une permission explicite accordée (space_permissions), éventuellement expirée.
 *
 * Les niveaux : manage > contribute > view > none.
 */

export const LEVELS = { none: 0, view: 1, contribute: 2, manage: 3 };
export const SCOPES = ['view', 'contribute', 'manage'];

export function scopeLevel(scope) {
  return LEVELS[scope] ?? LEVELS.none;
}

/** Un niveau ne peut jamais être supérieur à celui que l’on possède. */
export function assertScopeNotAbove(grantedLevel, requestedScope) {
  if (scopeLevel(requestedScope) > scopeLevel(grantedLevel)) {
    throw new HttpError(403, 'Vous ne pouvez pas accorder un accès supérieur au vôtre.');
  }
}

/**
 * La colonne `identities.email` est ajoutée par la migration 0005. Tant qu'elle
 * n'est pas appliquée (instance de démonstration), l'API s'adapte : l'adresse
 * de référence reste celle du compte authentifié (JWT).
 */
let hasIdentityEmail = null;

export async function identitiesHaveEmail(db) {
  if (hasIdentityEmail !== null) return hasIdentityEmail;
  const { error } = await db.from('identities').select('email').limit(1);
  hasIdentityEmail = !error;
  return hasIdentityEmail;
}

export async function getIdentity(db, userId) {
  const { data } = await db.from('identities').select('*').eq('user_id', userId).limit(1);
  return data && data[0] ? data[0] : null;
}

export async function ensureIdentity(db, user) {
  const email = (user.email || '').toLowerCase();
  const withEmail = await identitiesHaveEmail(db);
  const existing = await getIdentity(db, user.id);

  if (existing) {
    // L’adresse canonique provient toujours du compte authentifié.
    if (withEmail && email && existing.email !== email) {
      const { data } = await db
        .from('identities')
        .update({ email })
        .eq('id', existing.id)
        .eq('user_id', user.id)
        .select()
        .single();
      return data || existing;
    }
    return existing;
  }

  const meta = user.user_metadata || {};
  const payload = {
    user_id: user.id,
    display_name: meta.full_name || meta.name || (user.email || '').split('@')[0],
    headline: null,
    city: null,
    avatar: null,
    bio: '',
    links: [],
    created_at: new Date().toISOString(),
  };
  if (withEmail) payload.email = email;

  const { data } = await db.from('identities').insert(payload).select().single();
  return data;
}

/**
 * Relations où l’utilisateur est l’un des deux bouts.
 * Seules les relations **acceptées** sont prises en compte pour un accès ;
 * les demandes en attente sont listées à part.
 */
export async function getRelations(db, user, identity) {
  const identityId = identity ? identity.id : null;
  const { data } = await db.from('relations').select('*').eq('status', 'active');
  return (data || []).filter((relation) => {
    const fromUser = relation.from_type === 'user' && relation.from_id === identityId;
    const toUser = relation.to_type === 'user' && relation.to_id === identityId;
    return fromUser || toUser;
  });
}

/** Relations où l’utilisateur est le destinataire d’une demande en attente. */
export async function getPendingRelations(db, identity) {
  if (!identity) return [];
  const { data } = await db.from('relations').select('*').eq('status', 'pending');
  return (data || []).filter(
    (relation) => relation.to_type === 'user' && relation.to_id === identity.id,
  );
}

/**
 * Niveau d’accès de l’utilisateur à un espace.
 * Retourne { level, workspace, relation, grant }.
 */
export async function resolveAccess(db, workspaceId, user, identity, relations) {
  const { data: rows } = await db.from('workspaces').select('*').eq('id', workspaceId).limit(1);
  const workspace = rows && rows[0];
  if (!workspace) throw new HttpError(404, 'Espace introuvable.');

  if (workspace.owner_user_id === user.id) {
    return { level: 'manage', workspace, relation: null, grant: null };
  }

  // La relation doit être au bénéfice de l’appelant : c’est l’identité du
  // demandeur qui est « from_id ». Une relation dont l’appelant est la cible
  // ne lui ouvre aucun accès.
  const rel = (relations || []).find(
    (relation) =>
      relation.from_type === 'user' &&
      identity &&
      relation.from_id === identity.id &&
      relation.status === 'active' &&
      ((relation.to_type === 'workspace' && relation.to_id === workspace.id) ||
        (relation.to_type === 'organization' &&
          workspace.organization_id &&
          relation.to_id === workspace.organization_id)),
  );
  if (rel) {
    const scope = (rel.permissions && rel.permissions.scope) || 'view';
    return { level: scope, workspace, relation: rel, grant: null };
  }

  if (identity) {
    const { data: grants } = await db
      .from('space_permissions')
      .select('*')
      .eq('workspace_id', workspace.id)
      .eq('subject_type', 'user')
      .eq('subject_id', identity.id);
    const grant = (grants || []).find(
      (item) => !item.expires_at || new Date(item.expires_at).getTime() > Date.now(),
    );
    if (grant) {
      return { level: grant.scope || 'view', workspace, relation: null, grant };
    }
  }

  return { level: 'none', workspace, relation: null, grant: null };
}

/** Accès à une ressource : le niveau doit suffire, ou la ressource doit être autorisée. */
export function canRead(level, resources, resource) {
  if (scopeLevel(level) >= scopeLevel('contribute')) return true;
  if (!resources) return level === 'view';
  return resources[resource] !== false;
}

/** Filtrage des publications selon l’accès et la visibilité. */
export function visiblePublications(publications, level) {
  return (publications || []).filter((publication) => {
    if (publication.visibility === 'public') return true;
    if (scopeLevel(level) >= scopeLevel('contribute')) return true;
    return false;
  });
}

/** Filtrage de l’agenda : une entrée privée ne sort jamais d’un espace privé. */
export function visibleAgenda(entries, level, isOwner) {
  return (entries || []).filter((entry) => {
    if (isOwner) return true;
    if (entry.visibility === 'private') return false;
    if (entry.visibility === 'public') return true;
    return scopeLevel(level) >= scopeLevel('contribute');
  });
}

/**
 * Peut-on créer une relation impliquant cette cible ?
 * - sur soi-même : oui ;
 * - sur un espace / une organisation que l’on administre : oui, active ;
 * - sur une autre personne : uniquement en « demande », la cible doit accepter.
 */
export function relationCreationRule({ selfIdentityId, targetType, targetId, targetOwnerUserId, callerOwnsTarget }) {
  if (targetType === 'user' && targetId === selfIdentityId) {
    return { status: 'active', scope: 'manage' };
  }
  if (targetType === 'user') {
    return { status: 'pending', scope: 'view' };
  }
  if (callerOwnsTarget) {
    return { status: 'active', scope: 'contribute' };
  }
  return { status: 'pending', scope: 'view' };
}

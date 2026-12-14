import {assertNoLiveReferences} from './_live-references.js';
import {professionConfig} from './_profession-config.js';
import { HttpError, requireUser } from './_permissions.js';
import {respondAuthConfig} from './_auth-config.js';
import {projectLegacySeed} from './_legacy-vitrine.js';
import { handleBooking } from './_booking-handler.js';
import {handleShop} from './_shop-handler.js';
import {handleLiveRoom} from './_live-room.js';
import {handleLiveMusic} from './_live-music.js';
import {handleLiveTeam} from './_live-team.js';
import {handleMemoria} from './_memoria.js';
import {handleJournal} from './_journal-handler.js';
import {handleIntake} from './_intake-handler.js';
import {handleRelationPilot} from './_relation-pilot.js';
import {validateIntake} from './_intake.js';
import {publicPilot,publicDirectory,handlePublishPilot} from './_publish-pilot-handler.js';
import { validateSiteBindings } from './_causality.js';
import {nextDraftContent,restoreDraftContent} from './_draft-history.js';
import {catalogVocabulary,catalogLinkPatch,catalogResetPatch} from './_catalog-causality.js';
import { changeViewReferences, viewReference, verifyPublicView } from './_one-views.js';
import {
  assertScopeNotAbove,
  ensureIdentity,
  getIdentity,
  getPendingRelations,
  getRelations,
  relationCreationRule,
  resolveAccess,
  scopeLevel,
  visibleAgenda,
} from './_access.js';
import {
  ACTIVITY_KINDS,
  ENGINE_INSTRUMENTS,
  PERMISSION_SCOPES,
  RELATION_TYPES,
  UNIVERSES,
  getUniverse,
} from './_universes.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * L’utilisateur possède-t-il l’organisation visée ?
 * Trois conditions cumulatives :
 *  1. l’organisation existe ;
 *  2. l’utilisateur en est le propriétaire ;
 *  3. sinon, il holds une relation ACTIVE au périmètre « manage »
 *     **dont il est l’auteur** (from_id = son identité).
 * Une relation manage détenue par un tiers ne donne aucun droit.
 */
async function ownsOrganization(db, userId, organizationId, identityId) {
  if (!organizationId) return false;
  const { data: org } = await db
    .from('organizations')
    .select('id, owner_user_id')
    .eq('id', organizationId)
    .limit(1);
  if (!org || !org[0]) return false;
  if (org[0].owner_user_id === userId) return true;
  if (!identityId) return false;

  const { data: relations } = await db
    .from('relations')
    .select('id, from_type, from_id, permissions, status')
    .eq('to_type', 'organization')
    .eq('to_id', organizationId)
    .eq('status', 'active');

  return (relations || []).some(
    (relation) =>
      relation.from_type === 'user' &&
      relation.from_id === identityId &&
      relation.permissions &&
      relation.permissions.scope === 'manage',
  );
}

/**
 * Atelier universel : identité, organisations, activités, espaces, relations,
 * permissions, publications, projets et agenda personnel.
 *
 * Toute écriture est vérifiée côté serveur : une relation, une permission ou une
 * publication ne peut jamais concerner un espace que l’appelant n’administre pas,
 * et une relation avec un tiers reste une **demande** tant qu’elle n’est pas
 * acceptée par la partie concernée.
 */
export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const body = req.body || {};
    const query = req.query || {};

    if(req.method==='GET'&&query.action==='auth-config')return respondAuthConfig(res,req.runtimeEnv?.authConfigEnv||process.env);

    /* --------------------------- catalogue public --------------------------- */
    if (req.method === 'GET' && query.action === 'catalog') {
      return res.status(200).json({
        universes: UNIVERSES,
        instruments: ENGINE_INSTRUMENTS,
        activities: ACTIVITY_KINDS,
        relations: RELATION_TYPES,
        scopes: PERMISSION_SCOPES,
      });
    }

    /* ------------------- espace public (mini-site universel) ---------------- */
    if(req.method==='GET'&&query.action==='directory')return await publicDirectory(req,res);
    if (req.method === 'GET' && query.workspace) return await publicPilot(req,res);

    const { user, db } = await requireUser(req);
    if(req.method==='POST' && await handleBooking({req,db,user,body,res}))return;
    if(req.method==='POST' && await handleShop({db,user,body,res}))return;
    if(req.method==='POST' && await handleLiveRoom({db,user,body,res}))return;
    if(req.method==='POST' && await handleLiveMusic({db,user,body,res}))return;
    if(req.method==='POST' && await handleLiveTeam({db,user,body,res}))return;
    if(req.method==='POST' && await handleMemoria({db,user,body,res}))return;
    if(req.method==='POST' && await handleJournal({db,user,body,res}))return;
    if(req.method==='POST' && await handleIntake({db,user,body,res}))return;
    if(req.method==='POST' && await handlePublishPilot({req,db,user,body,res}))return;
    const identity = await ensureIdentity(db, user);
    if(!identity?.id)throw new HttpError(503,'Identité indisponible. Réessayez.');
    if(req.method==='POST'&&await handleRelationPilot({req,user,body,res}))return;
    const relations = await getRelations(db, user, identity);

    /* ------------------------------ lecture --------------------------------- */
    if (req.method === 'GET') {
      const [organizations, activities, workspaces, grants, publications, projects, entries, pending, invitations] =
        await Promise.all([
          db.from('organizations').select('*').eq('owner_user_id', user.id),
          db.from('activities').select('*').eq('user_id', user.id).order('id'),
          db.from('workspaces').select('*').eq('owner_user_id', user.id).order('id'),
          db.from('space_permissions').select('*').eq('subject_type', 'user').eq('subject_id', identity.id),
          db.from('publications').select('*').order('id'),
          db.from('projects').select('*').order('id'),
          db.from('agenda_entries').select('*').eq('subject_user_id', user.id).order('starts_at'),
          getPendingRelations(db, identity),
          db.from('space_invitations').select('id,workspace_id,email,scope,status,expires_at').eq('status', 'pending').order('id'),
        ]);

      if([organizations,activities,workspaces,publications,projects].some(x=>x.error))throw new HttpError(503,'Impossible de charger les données de vos espaces.');
      const myWorkspaces = (workspaces.data || []).map(space=>({...space, vocabulary:catalogVocabulary(space,UNIVERSES.find(u=>u.id===space.universe)), vocabulary_overrides:space.vocabulary||{}}));
      const myIds = myWorkspaces.map((workspace) => workspace.id);

      // Espaces rejoints : relations acceptées vers un espace, ou permission explicite.
      const joinedByRelation = relations
        .filter((relation) => relation.to_type === 'workspace')
        .map((relation) => relation.to_id);
      const joinedByGrant = (grants.data || []).map((grant) => grant.workspace_id);
      const joinedIds = Array.from(new Set([...joinedByRelation, ...joinedByGrant])).filter(
        (id) => !myIds.includes(id),
      );
      const joinedWorkspaces = joinedIds.length
        ? ((await db.from('workspaces').select('*').in('id', joinedIds)).data || []).map(space=>{const branding={...space.branding};delete branding.humanIntentions;return {...space,branding}})
        : [];

      const allWorkspaceIds = [...myIds, ...joinedIds];
      const myPublications = (publications.data || []).filter((publication) =>
        allWorkspaceIds.includes(publication.workspace_id)&& (!['journal-draft','project-intake','memoria-entry','live-team','live-room','live-music'].includes(publication.kind)||myIds.includes(publication.workspace_id)),
      ).map(publication=>projectLegacySeed(publication,myWorkspaces.find(space=>space.id===publication.workspace_id)));
      const myProjects = (projects.data || []).filter((project) =>
        allWorkspaceIds.includes(project.workspace_id),
      );
      const myEntries = (entries.data || []).filter(
        (entry) => !entry.workspace_id || allWorkspaceIds.includes(entry.workspace_id),
      );

      const { data: missions } = await db
        .from('provider_missions')
        .select('id, title, starts_at, ends_at, location, status, wedding_id, provider_user_id')
        .eq('provider_user_id', user.id);

      return res.status(200).json({
        identity,
        organizations: organizations.data || [],
        activities: activities.data || [],
        workspaces: myWorkspaces,
        joinedWorkspaces,
        relations: (relations || []).map((relation) => ({
          id: relation.id,
          relation: relation.relation,
          status: relation.status,
          from_type: relation.from_type,
          to_type: relation.to_type,
          permissions: relation.permissions || {},
        })),
        pendingRelations: (pending || []).map((relation) => ({
          id: relation.id,
          relation: relation.relation,
          from_type: relation.from_type,
        })),
        invitations: (invitations.data || []).filter((item) => item.email === (user.email || '').toLowerCase()).map(({id,workspace_id,email,scope,status,expires_at})=>({id,workspace_id,email,scope,status,expires_at})),
        grants: grants.data || [],
        publications: myPublications,
        projects: myProjects,
        agenda: visibleAgenda(myEntries, 'manage', true),
        agendaError: entries.error ? 'Lecture de l’agenda impossible.' : null,
        missions: missions || [],
        universes: UNIVERSES,
        instruments: ENGINE_INSTRUMENTS,
        activityKinds: ACTIVITY_KINDS,
        relationTypes: RELATION_TYPES,
        scopes: PERMISSION_SCOPES,
      });
    }

    /* ------------------------------ écriture -------------------------------- */
    if (req.method === 'POST') {
      const action = String(body.action || '');

      /* ------------------------------ identité ------------------------------- */
      if (action === 'identity') {
        const patch = body.patch || {};
        const allowed = ['display_name', 'headline', 'city', 'avatar', 'bio', 'links'];
        const clean = {};
        allowed.forEach((key) => {
          if (patch[key] !== undefined) clean[key] = patch[key];
        });
        const { data, error } = await db.from('identities').update(clean).eq('id', identity.id).select();
        if (error) throw error;
        return res.status(200).json(data && data[0]);
      }

      /* ---------------------------- organisation ----------------------------- */
      if (action === 'organization') {
        const name = String(body.name || '').trim();
        if (!name) throw new HttpError(400, 'Nom de l’organisation requis.');
        const { data, error } = await db
          .from('organizations')
          .insert({
            owner_user_id: user.id,
            name,
            slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`,
            kind: String(body.kind || 'entreprise'),
            universe: String(body.universe || 'entreprise'),
            logo: body.logo || null,
            accent: body.accent || null,
            bio: body.bio || '',
            city: body.city || null,
            links: body.links || [],
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      /* ----------------------------- activité ------------------------------- */
      if (action === 'activity') {
        const title = String(body.title || '').trim();
        if (!title) throw new HttpError(400, 'Intitulé de l’activité requis.');
        const subjectType = String(body.subject_type || 'user');
        let subjectId = identity.id;
        if (subjectType === 'organization') {
          const organizationId = Number(body.subject_id);
          if (!(await ownsOrganization(db, user.id, organizationId, identity.id))) {
            throw new HttpError(403, 'Vous n’administrez pas cette organisation.');
          }
          subjectId = organizationId;
        }
        const { data, error } = await db
          .from('activities')
          .insert({
            subject_type: subjectType,
            subject_id: subjectId,
            user_id: user.id,
            kind: String(body.kind || 'autre'),
            title,
            summary: body.summary || '',
            universe: String(body.universe || 'portefeuille'),
            is_primary: Boolean(body.is_primary),
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      /* --------------------------- espace de travail -------------------------- */
      if (action === 'workspace') {
        const id = body.id ? Number(body.id) : null;
        const universe = String(body.universe || 'portefeuille');
        const config = getUniverse(universe);

        if (!id) {
          if(!UNIVERSES.some(u=>u.id===universe))throw new HttpError(400,'Univers inconnu.');
          let profession;try{if(body.profession)profession=professionConfig(body.profession,universe)}catch(e){throw new HttpError(400,e.message)}
          const title = String(body.title || '').trim();
          if(!title||title.length>160)throw new HttpError(400,'Nom de l’espace requis (160 caractères maximum).');
          if (body.organization_id && !(await ownsOrganization(db, user.id, Number(body.organization_id), identity.id))) {
            throw new HttpError(403, 'Vous n’administrez pas cette organisation.');
          }
          if (body.activity_id) {
            const { data: activity } = await db
              .from('activities')
              .select('id')
              .eq('id', Number(body.activity_id))
              .eq('user_id', user.id)
              .limit(1);
            if (!activity || !activity.length) throw new HttpError(403, 'Activité inconnue.');
          }
          const { data, error } = await db
            .from('workspaces')
            .insert({
              owner_user_id: user.id,
              organization_id: body.organization_id ? Number(body.organization_id) : null,
              identity_id: identity.id,
              slug: `${slugify(title)}-${Math.random().toString(36).slice(2, 6)}`,
              title,
              universe,
              activity_id: body.activity_id ? Number(body.activity_id) : null,
              status: 'active',
              branding: { accent: config.accent, ...(profession?{profession}:{}) },
              vocabulary: config.vocabulary || {},
              instruments: config.instruments || [],
              published: false,
              created_at: new Date().toISOString(),
            })
            .select()
            .single();
          if (error) throw error;

          // The blank site is derived in the editor until the owner explicitly saves.
          // Creating a workspace is one insert; no implicit public publication.
          return res.status(201).json(data);
        }

        const access = await resolveAccess(db, id, user, identity, relations);
        if (access.level !== 'manage') throw new HttpError(403, 'Vous n’administrez pas cet espace.');

        const patch = body.patch || {};
        const allowed = [
          'title',
          'universe',
          'activity_id',
          'organization_id',
          'status',
          'branding',
          'vocabulary',
          'instruments',
          'published',
        ];
        const clean = {};
        allowed.forEach((key) => {
          if (patch[key] !== undefined) clean[key] = patch[key];
        });
        if(clean.published===true)throw new HttpError(409,'Utilisez la publication vérifiée depuis l’éditeur de vitrine.');
        if(clean.universe!==undefined&&!UNIVERSES.some(u=>u.id===clean.universe))throw new HttpError(400,'Univers inconnu.');
        if (clean.organization_id && !(await ownsOrganization(db, user.id, Number(clean.organization_id)))) {
          throw new HttpError(403, 'Vous n’administrez pas cette organisation.');
        }
        if (clean.activity_id) {
          const { data: activity } = await db
            .from('activities')
            .select('id')
            .eq('id', Number(clean.activity_id))
            .eq('user_id', user.id)
            .limit(1);
          if (!activity || !activity.length) throw new HttpError(403, 'Activité inconnue.');
        }
        if (clean.instruments && !Array.isArray(clean.instruments)) {
          throw new HttpError(400, 'Liste d’instruments invalide.');
        }
        const { data, error } = await db.from('workspaces').update(clean).eq('id', id).select();
        if (error) throw error;
        if (!data || !data.length) throw new HttpError(404, 'Espace introuvable.');
        return res.status(200).json(data[0]);
      }

      if(action==='profession-details'){
        const access=await resolveAccess(db,Number(body.workspace_id),user,identity,relations);const space=access.workspace;
        if(space.owner_user_id!==user.id)throw new HttpError(403,'Espace non détenu.');
        let profession;try{profession=professionConfig(space.branding?.profession?.id,space.universe,body.values)}catch(e){throw new HttpError(400,e.message)}
        const {data,error}=await db.from('workspaces').update({branding:{...space.branding,profession}}).eq('id',space.id).eq('owner_user_id',user.id).eq('branding',JSON.stringify(space.branding||{})).select('id');
        if(error)throw error;if(!data?.length)throw new HttpError(409,'L’espace a changé. Actualisez.');return res.status(200).json({ok:true});
      }
      /* Owner-only opt-in catalog vocabulary. CAS protects concurrent settings. */
      if (action === 'catalog-link') {
        const id=Number(body.workspace_id);
        if (!Number.isSafeInteger(id)||id<1||!['link','unlink','reset'].includes(body.operation)) throw new HttpError(400,'Configuration invalide.');
        const access=await resolveAccess(db,id,user,identity,relations);
        const space=access.workspace;
        if(space.owner_user_id!==user.id)throw new HttpError(403,'Espace non détenu.');
        const config=UNIVERSES.find(u=>u.id===space.universe);
        if(!config)throw new HttpError(409,'Univers inconnu.');
        if(body.operation==='reset'&&body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
        let patch;
        try{patch=body.operation==='reset'?catalogResetPatch(space,config):catalogLinkPatch(space,config,body.operation)}catch{throw new HttpError(409,'Configuration indisponible.');}
        const {data,error}=await db.from('workspaces').update(patch).eq('id',id).eq('owner_user_id',user.id).eq('universe',space.universe)
          .eq('branding',JSON.stringify(space.branding||{})).eq('vocabulary',JSON.stringify(space.vocabulary||{})).select('id');
        if(error)throw error;
        if(!data?.length)throw new HttpError(409,'L’espace a changé. Actualisez puis recommencez.');
        return res.status(200).json({ok:true});
      }

      /* Private, owner-only intentions; never included in the public snapshot. */
      if (action === 'human-intentions') {
        const id=Number(body.workspace_id);
        if(!Number.isSafeInteger(id)||id<1)throw new HttpError(400,'Espace invalide.');
        const allowed=['learn','teach','support','meet','remember','build'];
        if(!Array.isArray(body.intentions)||body.intentions.length>6||body.intentions.some(v=>!allowed.includes(v)))throw new HttpError(400,'Intentions invalides.');
        const access=await resolveAccess(db,id,user,identity,relations);
        const space=access.workspace;
        if(space.owner_user_id!==user.id)throw new HttpError(403,'Espace non détenu.');
        const previous=space.branding?.humanIntentions||{};
        const cleanTopics=value=>{
          if(!Array.isArray(value)||value.length>12||value.some(v=>typeof v!=='string'||!v.trim()||v.trim().length>80))throw new HttpError(400,'Sujets invalides (12 maximum, 80 caractères chacun).');
          return [...new Set(value.map(v=>v.trim()))];
        };
        const offers=cleanTopics(body.offers===undefined?(previous.offers||[]):body.offers);
        const seeks=cleanTopics(body.seeks===undefined?(previous.seeks||[]):body.seeks);
        const branding={...space.branding,humanIntentions:{version:1,items:[...new Set(body.intentions)],offers,seeks}};
        const {data,error}=await db.from('workspaces').update({branding}).eq('id',id).eq('owner_user_id',user.id).eq('branding',JSON.stringify(space.branding||{})).select('id');
        if(error)throw error;
        if(!data?.length)throw new HttpError(409,'L’espace a changé. Actualisez puis recommencez.');
        return res.status(200).json({ok:true});
      }

      /* ------------------------------- relations ----------------------------- */
      if (action === 'relation') {
        const targetType = String(body.to_type || 'user');
        const targetId = Number(body.to_id);
        if (!targetId) throw new HttpError(400, 'Cible de relation manquante.');

        let targetOwnerUserId = null;
        let callerOwnsTarget = false;

        if (targetType === 'user') {
          const { data: target } = await db.from('identities').select('*').eq('id', targetId).limit(1);
          if (!target || !target[0]) throw new HttpError(404, 'Personne inconnue.');
          targetOwnerUserId = target[0].user_id;
        } else if (targetType === 'workspace') {
          const { data: target } = await db.from('workspaces').select('*').eq('id', targetId).limit(1);
          if (!target || !target[0]) throw new HttpError(404, 'Espace introuvable.');
          targetOwnerUserId = target[0].owner_user_id;
          callerOwnsTarget = target[0].owner_user_id === user.id;
        } else if (targetType === 'organization') {
          const { data: target } = await db.from('organizations').select('*').eq('id', targetId).limit(1);
          if (!target || !target[0]) throw new HttpError(404, 'Organisation introuvable.');
          targetOwnerUserId = target[0].owner_user_id;
          callerOwnsTarget = await ownsOrganization(db, user.id, targetId, identity.id);
        } else {
          throw new HttpError(400, 'Type de cible inconnu.');
        }

        // Interdiction de s’attribuer un accès sur un espace que l’on n’administre pas.
        const rule = relationCreationRule({
          selfIdentityId: identity.id,
          targetType,
          targetId,
          targetOwnerUserId,
          callerOwnsTarget,
        });

        const requestedScope = String((body.permissions && body.permissions.scope) || 'view');
        assertScopeNotAbove(rule.scope, requestedScope);

        const { data, error } = await db
          .from('relations')
          .insert({
            from_type: 'user',
            from_id: identity.id,
            to_type: targetType,
            to_id: targetId,
            relation: String(body.relation || 'collaborateur'),
            status: rule.status,
            permissions: { scope: requestedScope },
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      if (action === 'accept-relation') {
        const id = Number(body.id);
        const { data: rows } = await db.from('relations').select('*').eq('id', id).limit(1);
        const relation = rows && rows[0];
        if (!relation) throw new HttpError(404, 'Demande introuvable.');
        if (relation.status !== 'pending') throw new HttpError(400, 'Cette relation est déjà traitée.');
        const isTarget = relation.to_type === 'user' && relation.to_id === identity.id;
        if (!isTarget) throw new HttpError(403, 'Seule la personne invitée peut accepter.');
        const { data, error } = await db
          .from('relations')
          .update({ status: 'active' })
          .eq('id', id)
          .eq('status', 'pending')
          .select();
        if (error) throw error;
        return res.status(200).json(data && data[0]);
      }

      /* ------------------------------ permissions ---------------------------- */
      if (action === 'grant') {
        const workspaceId = Number(body.workspace_id);
        const access = await resolveAccess(db, workspaceId, user, identity, relations);
        if (access.level !== 'manage') throw new HttpError(403, 'Vous n’administrez pas cet espace.');
        const scope = String(body.scope || 'view');
        assertScopeNotAbove(access.level, scope);
        const subjectId = Number(body.subject_id);
        if (!subjectId) throw new HttpError(400, 'Bénéficiaire manquant.');
        const { data, error } = await db
          .from('space_permissions')
          .insert({
            workspace_id: workspaceId,
            subject_type: String(body.subject_type || 'user'),
            subject_id: subjectId,
            scope,
            resources: body.resources || {},
            note: body.note || null,
            expires_at: body.expires_at || null,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      /* Versioned private site draft. One row, owner-only, compare-and-swap. */
      if (action==='site-draft-history') {
        const id=Number(body.id),workspaceId=Number(body.workspace_id);
        if(!Number.isSafeInteger(workspaceId)||workspaceId<1||!Number.isSafeInteger(body.expected_revision)||body.expected_revision<0||!['save','restore'].includes(body.operation))throw new HttpError(400,'Commande invalide.');
        const access=await resolveAccess(db,workspaceId,user,identity,relations);
        if(access.workspace.owner_user_id!==user.id)throw new HttpError(403,'Espace non détenu.');
        if(access.workspace.published)throw new HttpError(409,'Retirez la publication avant de modifier le brouillon.');
        let row=null;
        if(body.id!=null){
          if(!Number.isSafeInteger(id)||id<1)throw new HttpError(400,'Identifiant invalide.');
          const result=await db.from('publications').select('*').eq('id',id).eq('workspace_id',workspaceId).eq('kind','site').eq('visibility','private').maybeSingle();
          if(result.error)throw result.error;
          row=result.data;
          if(!row)throw new HttpError(404,'Brouillon privé introuvable.');
        }else{
          // Creation is kept on existing generic flow; avoid duplicate initial drafts.
          throw new HttpError(409,'Enregistrez d’abord le premier brouillon.');
        }
        let content;
        try{content=body.operation==='restore'?restoreDraftContent(row.content,body.restore_revision,body.expected_revision):nextDraftContent(row.content,body.blocks,body.expected_revision)}
        catch(e){throw new HttpError(e.code==='conflict'?409:400,e.message);}
        const result=await db.from('publications').update({content}).eq('id',id).eq('workspace_id',workspaceId).eq('kind','site').eq('visibility','private').eq('content',JSON.stringify(row.content)).select('id,content');
        if(result.error)throw result.error;
        if(!result.data?.length)throw new HttpError(409,'Le brouillon a changé. Rechargez avant de poursuivre.');
        return res.status(200).json(result.data[0]);
      }

      /* ----------------------------- publications ---------------------------- */
      if (action === 'publication') {
        if(['booking-offer','shop-resource','journal-draft','project-intake','memoria-entry','live-team','live-room','live-music'].includes(body.kind))throw new HttpError(400,'Utilisez le catalogue Booking privé.');
        if(body.content && Object.hasOwn(body.content,'public_snapshot'))throw new HttpError(400,'Utilisez la commande de publication pilote.');
        if(body.content && Object.hasOwn(body.content,'draft_history'))throw new HttpError(400,'Utilisez la commande de versionnement privée.');
        const workspaceId = Number(body.workspace_id);
        const access = await resolveAccess(db, workspaceId, user, identity, relations);
        if (scopeLevel(access.level) < scopeLevel('contribute')) {
          throw new HttpError(403, 'Vous ne pouvez pas publier dans cet espace.');
        }
        const visibility = ['public', 'workspace', 'private'].includes(body.visibility)
          ? body.visibility
          : 'workspace';
        if (visibility === 'public') throw new HttpError(409,'Utilisez la publication vérifiée depuis l’éditeur de vitrine.');
        if (body.kind==='site' && !validateSiteBindings(body.content,visibility)) throw new HttpError(400,'Références causales invalides ou réservées à un brouillon privé.');
        const payload = {
          workspace_id: workspaceId,
          project_id: body.project_id ? Number(body.project_id) : null,
          slug: slugify(body.slug || body.title || 'page'),
          kind: String(body.kind || 'page'),
          title: String(body.title || '').trim(),
          summary: body.summary || '',
          content: body.content || {},
          visibility,
          published_at: visibility === 'public' ? new Date().toISOString() : null,
          created_at: new Date().toISOString(),
        };
        if (body.id) {
          const existing=await db.from('publications').select('content,kind').eq('id',Number(body.id)).eq('workspace_id',workspaceId).maybeSingle();
          if(existing.error)throw existing.error;
          if(existing.data?.content && Object.hasOwn(existing.data.content,'public_snapshot'))throw new HttpError(409,'Utilisez le brouillon versionné et la commande de retrait.');
          if(existing.data?.content && Object.hasOwn(existing.data.content,'draft_history'))throw new HttpError(409,'Ce brouillon utilise le versionnement privé.');
          if(['booking-offer','shop-resource','journal-draft','project-intake','memoria-entry','live-team','live-room','live-music'].includes(existing.data?.kind))throw new HttpError(403,'Utilisez le catalogue Booking privé.');
          const { data, error } = await db
            .from('publications')
            .update(payload)
            .eq('id', Number(body.id))
            .eq('workspace_id', workspaceId)
            .select();
          if (error) throw error;
          if (!data || !data.length) throw new HttpError(404, 'Publication introuvable.');
          return res.status(200).json(data[0]);
        }
        const { data, error } = await db.from('publications').insert(payload).select().single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      /* -------------------------------- projets ------------------------------ */
      if (action === 'project') {
        const workspaceId = Number(body.workspace_id);
        const access = await resolveAccess(db, workspaceId, user, identity, relations);
        if (scopeLevel(access.level) < scopeLevel('contribute')) {
          throw new HttpError(403, 'Vous ne pouvez pas créer de projet dans cet espace.');
        }
        const { data, error } = await db
          .from('projects')
          .insert({
            workspace_id: workspaceId,
            universe: String(body.universe || 'portefeuille'),
            title: String(body.title || '').trim(),
            slug: slugify(body.slug || body.title || 'projet'),
            status: 'active',
            starts_at: body.starts_at || null,
            ends_at: body.ends_at || null,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      /* -------- local representation activation, owner only; never remote code -------- */
      if (action === 'one-view') {
        const workspaceId = Number(body.workspace_id);
        const operation = body.operation;
        const ref = viewReference(body.instrument_id, body.version);
        if (!ref || !['activate','remove'].includes(operation) || body.confirmed !== true ||
          !Number.isSafeInteger(workspaceId) || workspaceId < 1) throw new HttpError(400,'Représentation ou confirmation invalide.');
        const access = await resolveAccess(db, workspaceId, user, identity, relations);
        if (access.workspace.owner_user_id !== user.id) throw new HttpError(403,'Espace non détenu.');
        const current = access.workspace.instruments;
        if (!Array.isArray(current) || !current.every(v=>typeof v==='string')) throw new HttpError(409,'Configuration invalide.');
        if (operation === 'activate' && !current.includes(ref)) {
          let valid = false;
          try { valid = await verifyPublicView(body.instrument_id,body.version); } catch { /* fail closed */ }
          if (!valid) throw new HttpError(409,'Version publique non vérifiable. Réessayez.');
        }
        const next = changeViewReferences(current,body.instrument_id,body.version,operation);
        if (JSON.stringify(next) === JSON.stringify(current)) return res.status(200).json({instruments:current});
        // Compare and swap: preserve concurrent native instrument changes.
        const { data,error } = await db.from('workspaces').update({instruments:next})
          .eq('id',workspaceId).eq('owner_user_id',user.id).eq('instruments',JSON.stringify(current)).select('instruments');
        if (error) throw error;
        if (!data?.length) throw new HttpError(409,'L’espace a changé. Actualisez puis recommencez.');
        return res.status(200).json(data[0]);
      }

      /* --------- private personal agenda pilot: no remote delegation ---------- */
      if (action === 'agenda-personal') {
        const operation = String(body.operation || '');
        if (!['create', 'update', 'delete'].includes(operation)) throw new HttpError(400, 'Opération inconnue.');
        const id = Number(body.id);
        const ownedEntry = () => db.from('agenda_entries')
          .select('id,source,source_id,workspace_id').eq('id', id).eq('subject_user_id', user.id)
          .in('source', ['manual','intake-manual']).eq('visibility', 'private').is('project_id', null).limit(1);
        let previous=null;
        if (operation !== 'create') {
          if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(400, 'Identifiant invalide.');
          const { data: existing, error } = await ownedEntry();
          if (error) throw error;
          if (!existing?.length) throw new HttpError(404, 'Événement introuvable ou non modifiable.');
          previous=existing[0];
        }
        if (operation === 'delete') {
          if (body.confirmed !== true) throw new HttpError(400, 'Confirmation requise.');
          await assertNoLiveReferences(db,previous.workspace_id,id);
          const { data, error } = await db.from('agenda_entries').delete()
            .eq('id', id).eq('subject_user_id', user.id).in('source', ['manual','intake-manual']).eq('visibility', 'private')
            .is('project_id', null).select('id');
          if (error) throw error;
          if (!data?.length) throw new HttpError(404, 'Événement introuvable.');
          return res.status(200).json({ ok: true });
        }
        const title = typeof body.title === 'string' ? body.title.trim() : '';
        const location = typeof body.location === 'string' ? body.location.trim() : '';
        const start = typeof body.starts_at === 'string' ? Date.parse(body.starts_at) : NaN;
        const end = body.ends_at == null ? null : typeof body.ends_at === 'string' ? Date.parse(body.ends_at) : NaN;
        if (!title || title.length > 200 || location.length > 300 || !Number.isFinite(start) ||
          (end !== null && (!Number.isFinite(end) || end < start))) throw new HttpError(400, 'Titre, lieu ou horaires invalides.');
        const workspaceId = body.workspace_id == null ? null : Number(body.workspace_id);
        if (workspaceId !== null) {
          if (!Number.isSafeInteger(workspaceId) || workspaceId < 1) throw new HttpError(400, 'Espace invalide.');
          const access = await resolveAccess(db, workspaceId, user, identity, relations);
          if (access.workspace.owner_user_id !== user.id) throw new HttpError(403, 'Choisissez un espace dont vous êtes propriétaire.');
        }
        if(previous&&previous.workspace_id!==workspaceId)await assertNoLiveReferences(db,previous.workspace_id,id);
        let source=previous?.source||'manual', sourceId=previous?.source_id??null;
        if(previous?.source==='intake-manual'&&previous.workspace_id!==workspaceId)throw new HttpError(400,'Le rendez-vous reste dans l’espace de sa demande.');
        if(body.intake_id!=null){
          if(operation!=='create'||!Number.isSafeInteger(body.intake_id)||body.intake_id<1||workspaceId===null)throw new HttpError(400,'Lien de demande invalide.');
          const ref=await db.from('publications').select('content').eq('id',body.intake_id).eq('workspace_id',workspaceId).eq('kind','project-intake').eq('visibility','private').maybeSingle();
          if(ref.error)throw ref.error;if(!ref.data)throw new HttpError(404,'Demande privée introuvable dans cet espace.');
          let request;try{request=validateIntake(ref.data.content?.intake)}catch{throw new HttpError(400,'Demande invalide.');}
          if(request.status==='closed')throw new HttpError(409,'Réouvrez la demande avant de planifier un rendez-vous.');
          source='intake-manual';sourceId=body.intake_id;
        }
        const payload = {
          title, location: location || null, workspace_id: workspaceId,
          starts_at: new Date(start).toISOString(), ends_at: end === null ? null : new Date(end).toISOString(),
          visibility: 'private', source, source_id:sourceId, project_id: null,
        };
        const result = operation === 'create'
          ? await db.from('agenda_entries').insert({ ...payload, subject_user_id: user.id }).select().single()
          : await db.from('agenda_entries').update(payload).eq('id', id).eq('subject_user_id', user.id)
              .in('source', ['manual','intake-manual']).eq('visibility', 'private').is('project_id', null).select().single();
        if (result.error) throw result.error;
        return res.status(operation === 'create' ? 201 : 200).json(result.data);
      }

      /* -------------------------------- agenda ------------------------------- */
      if (action === 'agenda') {
        if(body.source==='intake-manual')throw new HttpError(400,'Utilisez la commande agenda-personal pour relier une demande.');
        const workspaceId = body.workspace_id ? Number(body.workspace_id) : null;
        if (workspaceId) {
          const access = await resolveAccess(db, workspaceId, user, identity, relations);
          if (scopeLevel(access.level) < scopeLevel('view')) {
            throw new HttpError(403, 'Cet espace ne vous est pas accessible.');
          }
        }
        const { data, error } = await db
          .from('agenda_entries')
          .insert({
            subject_user_id: user.id,
            workspace_id: workspaceId,
            project_id: body.project_id ? Number(body.project_id) : null,
            title: String(body.title || '').trim(),
            starts_at: body.starts_at || null,
            ends_at: body.ends_at || null,
            location: body.location || null,
            visibility: ['private', 'workspace', 'public'].includes(body.visibility)
              ? body.visibility
              : 'private',
            source: String(body.source || 'manual'),
            source_id: body.source_id ? Number(body.source_id) : null,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      /* ------------------------- invitation d'un collaborateur ------------------ */
      // Closed until atomic, hashed invitation commands are deployed and verified.
      if (action === 'invite' || action === 'accept-invite') {
        res.setHeader('Cache-Control','private, no-store');
        throw new HttpError(503,'Les invitations d’espace sont temporairement indisponibles.');
      }

      throw new HttpError(400, 'Action inconnue.');
    }

    if (req.method === 'DELETE') {
      const id = Number(body.id);

      if (body.resource === 'relation') {
        const { data: rows } = await db.from('relations').select('*').eq('id', id).limit(1);
        const relation = rows && rows[0];
        if (!relation) throw new HttpError(404, 'Relation introuvable.');
        const isParty =
          (relation.from_type === 'user' && relation.from_id === identity.id) ||
          (relation.to_type === 'user' && relation.to_id === identity.id);
        if (!isParty) throw new HttpError(403, 'Vous ne pouvez pas modifier cette relation.');
        const { data, error } = await db
          .from('relations')
          .update({ status: 'revoked' })
          .eq('id', id)
          .select();
        if (error) throw error;
        return res.status(200).json(data && data[0]);
      }

      if (body.resource === 'grant') {
        const { data: grants } = await db.from('space_permissions').select('*').eq('id', id).limit(1);
        const grant = grants && grants[0];
        if (!grant) throw new HttpError(404, 'Permission introuvable.');
        const access = await resolveAccess(db, grant.workspace_id, user, identity, relations);
        if (access.level !== 'manage') throw new HttpError(403, 'Vous n’administrez pas cet espace.');
        const { error } = await db.from('space_permissions').delete().eq('id', id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      if (body.resource === 'invitation') {
        const { data: rows } = await db.from('space_invitations').select('*').eq('id', id).limit(1);
        const invitation = rows && rows[0];
        if (!invitation) throw new HttpError(404, 'Invitation introuvable.');
        const access = await resolveAccess(db, invitation.workspace_id, user, identity, relations);
        if (access.level !== 'manage') throw new HttpError(403, 'Vous n’administrez pas cet espace.');
        const { error } = await db.from('space_invitations').update({ status: 'revoked' }).eq('id', id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      if (body.resource === 'publication') {
        const { data: rows } = await db.from('publications').select('*').eq('id', id).limit(1);
        const publication = rows && rows[0];
        if(['shop-resource','journal-draft','project-intake','memoria-entry','live-team','live-room','live-music'].includes(publication?.kind))throw new HttpError(400,'Utilisez le registre SHOP privé.');
        if (!publication) throw new HttpError(404, 'Publication introuvable.');
        const access = await resolveAccess(db, publication.workspace_id, user, identity, relations);
        if (scopeLevel(access.level) < scopeLevel('manage')) {
          throw new HttpError(403, 'Vous n’administrez pas cet espace.');
        }
        const { error } = await db.from('publications').delete().eq('id', id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      throw new HttpError(400, 'Ressource inconnue.');
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error('universe API error:', err);
    return res.status(status).json({ error: err.message || 'Erreur serveur' });
  }
}

/**
 * Seed du catalogue des univers + espace de démonstration.
 *   node scripts/seed-universes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { loadEnv, hasDatabase, skipWithoutDatabase } = await import('./_env.mjs');
loadEnv(root);
if (!hasDatabase()) skipWithoutDatabase('Seed des univers');

const { UNIVERSES } = await import('../api/_universes.js');
const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');

const db = (await getServiceSupabase()) || (await getPublicSupabase());
const USER_ID = process.env.DEMO_USER_ID || '4f1daa17-50fc-4d6e-8252-bcdf3fe8a8ab';

for (const universe of UNIVERSES) {
  const { data: existing } = await db.from('universe_configs').select('id').eq('universe', universe.id).limit(1);
  const payload = {
    universe: universe.id,
    version: '1.0.0',
    label: universe.label,
    summary: universe.summary,
    status: universe.status,
    instruments: universe.instruments,
    sections: universe.sections,
    vocabulary: universe.vocabulary,
  };
  if (existing && existing.length) {
    await db.from('universe_configs').update(payload).eq('id', existing[0].id);
  } else {
    await db.from('universe_configs').insert(payload);
  }
}
console.log(`[seed] ${UNIVERSES.length} univers enregistrés.`);

// Identité + espace de démonstration pour le compte de démonstration.
const { data: identityRows } = await db.from('identities').select('*').eq('user_id', USER_ID).limit(1);
let identity = identityRows && identityRows[0];
if (!identity) {
  const { data } = await db
    .from('identities')
    .insert({
      user_id: USER_ID,
      display_name: 'Camille & Étienne',
      headline: 'Photographe & traiteur — studio de démonstration',
      city: 'Annecy',
      bio: 'Espace professionnel de démonstration.',
      links: [],
      created_at: new Date().toISOString(),
    })
    .select()
    .single();
  identity = data;
}

const { data: activityRows } = await db.from('activities').select('*').eq('user_id', USER_ID).limit(1);
let activity = activityRows && activityRows[0];
if (!activity) {
  const { data } = await db
    .from('activities')
    .insert({
      subject_type: 'user',
      subject_id: identity.id,
      user_id: USER_ID,
      kind: 'artiste',
      title: 'Studio Lumière',
      summary: 'Photographie, stylisme et scénographie.',
      universe: 'portefeuille',
      is_primary: true,
      created_at: new Date().toISOString(),
    })
    .select()
    .single();
  activity = data;
}

const { data: workspaceRows } = await db.from('workspaces').select('*').eq('owner_user_id', USER_ID).limit(1);
if (!workspaceRows || !workspaceRows.length) {
  const { data } = await db
    .from('workspaces')
    .insert({
      owner_user_id: USER_ID,
      organization_id: null,
      identity_id: identity.id,
      slug: 'studio-lumiere',
      title: 'Studio Lumière',
      universe: 'portefeuille',
      activity_id: activity.id,
      status: 'active',
      branding: { accent: '#0a0a0a' },
      vocabulary: { project: 'Commande', mission: 'Collaboration', workspace: 'Atelier' },
      instruments: ['editor', 'mini-site', 'themes', 'agenda', 'projects', 'documents', 'messages', 'relations', 'publication', 'media'],
      published: true,
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  await db.from('publications').insert({
    workspace_id: data.id,
    slug: 'accueil',
    kind: 'site',
    title: 'Studio Lumière',
    summary: 'Photographie de mariage et scénographie dans les Alpes.',
    content: {
      blocks: [
        {
          type: 'hero',
          eyebrow: 'Studio Lumière',
          title: 'Photographie & scénographie',
          subtitle: 'Annecy, les Alpes — à la demande dans toute la France.',
          cta: 'Voir les prestations',
        },
        {
          type: 'intro',
          title: 'Une image juste, un lieu qui raconte.',
          body: 'Nous accompagnons les couples qui veulent un rendu sensible et sur mesure : reportage de la journée, scénographie florale, direction artistique.',
        },
        {
          type: 'list',
          title: 'Prestations',
          items: [
            { title: 'Reportage photo', meta: 'Journée complète', body: 'Album fine-art livré sous six semaines.' },
            { title: 'Scénographie florale', meta: 'Sur devis', body: 'Arche, tables et compositions sur mesure.' },
            { title: 'Direction artistique', meta: 'Sur devis', body: 'Papeterie, invitations et scénographie.' },
          ],
        },
        { type: 'contact', title: 'Écrire au studio', email: 'bonjour@studio-lumiere.fr', address: 'Annecy, France' },
      ],
    },
    visibility: 'public',
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  });

  console.log('[seed] Espace de démonstration « Studio Lumière » créé et publié.');
} else {
  console.log('[seed] Espace de démonstration déjà présent.');
}

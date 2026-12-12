import fs from 'node:fs';

const env = fs.readFileSync('.env', 'utf8');
env.split('\n').forEach((line) => {
  const match = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
  if (match) process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
});

const { DEMO_SECTIONS, DEMO_WEDDING } = await import('./demo-content.mjs');
const { getServiceSupabase, getPublicSupabase } = await import('../api/_supabase.js');

const USER_ID = process.env.DEMO_USER_ID || '4f1daa17-50fc-4d6e-8252-bcdf3fe8a8ab';

const supabase = (await getServiceSupabase()) || (await getPublicSupabase());

const { data: weddings, error: weddingError } = await supabase
  .from('weddings')
  .select('*')
  .eq('slug', DEMO_WEDDING.slug)
  .limit(1);
if (weddingError) throw weddingError;

let wedding = weddings && weddings[0];
if (!wedding) {
  const { data, error } = await supabase
    .from('weddings')
    .insert({ ...DEMO_WEDDING, user_id: USER_ID })
    .select()
    .single();
  if (error) throw error;
  wedding = data;
  console.log('Mariage de démonstration créé.');
}

const { data: existing, error: existingError } = await supabase
  .from('sections')
  .select('id')
  .eq('wedding_id', wedding.id);
if (existingError) throw existingError;

if (!existing || existing.length === 0) {
  const rows = DEMO_SECTIONS.map((section) => ({
    wedding_id: wedding.id,
    user_id: USER_ID,
    section_key: section.section_key,
    label: section.label,
    enabled: true,
    sort_order: section.sort_order,
    content: section.content,
    updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase.from('sections').insert(rows);
  if (error) throw error;
  console.log(`Sections de démonstration insérées : ${rows.length}`);
} else {
  console.log(`Sections déjà présentes : ${existing.length}`);
}

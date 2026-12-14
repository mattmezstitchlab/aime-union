import { getServiceSupabase, getScopedSupabase, resolveUser, rateLimit } from './_supabase.js';

import {guestSchedule} from './_guest-access.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function ipOf(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
  return req.headers['x-real-ip'] || 'local';
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    res.setHeader('Cache-Control','private, no-store');
    const publicEnabled = process.env.UNION_PUBLIC_WEDDING_ENABLED === 'true' && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
    const bearer = (req.headers.authorization || '').replace('Bearer ','').trim();
    const scoped = bearer ? await getScopedSupabase(bearer) : null;
    const user = scoped ? await resolveUser(scoped,bearer) : null;
    const service = publicEnabled ? await getServiceSupabase() : null;
    let supabase = service;
    if (req.method === 'GET') {
      const slug = req.query && req.query.slug ? String(req.query.slug) : '';
      const inviteToken = req.query && req.query.invite ? String(req.query.invite) : '';
      if (!slug) return res.status(400).json({ error: 'Slug manquant.' });

      let wedding = null;
      if (user && scoped) {
        const {data,error} = await scoped.from('weddings').select('*').eq('slug',slug).eq('user_id',user.id).limit(1);
        if (error) throw error;
        if (data?.length) { wedding=data[0]; supabase=scoped; }
      }
      if (!wedding && service) {
        const {data,error} = await service.from('weddings').select('*').eq('slug',slug).eq('published',true).limit(1);
        if (error) throw error;
        wedding=data?.[0];
      }
      if (!wedding || !supabase) return res.status(404).json({ error: 'Ce mini-site est introuvable.' });

      const id = wedding.id;
      const [sections, schedule, faqs, guests] = await Promise.all([
        supabase.from('sections').select('*').eq('wedding_id', id).order('sort_order', { ascending: true }),
        supabase.from('schedule_items').select('*').eq('wedding_id', id).order('sort_order', { ascending: true }),
        supabase.from('faqs').select('*').eq('wedding_id', id).order('sort_order', { ascending: true }),
        supabase.from('guests').select('status, party_size').eq('wedding_id', id),
      ]);

      const failed = [sections,schedule,faqs,guests].find(r=>r.error);
      if (failed) throw failed.error;
      const all = guests.data || [];
      const stats = {
        invited: all.length,
        accepted: all.filter((g) => g.status === 'accepted').length,
        declined: all.filter((g) => g.status === 'declined').length,
        pending: all.filter((g) => g.status === 'pending').length,
        people: all.filter((g) => g.status === 'accepted').reduce((sum, g) => sum + (g.party_size || 1), 0),
      };

      // Pré-remplissage du formulaire via un lien d’invitation personnel :
      // le jeton est le secret, il n’est transmis que par l’invité concerné.
      let invite = null, access = null;
      if (inviteToken && publicEnabled && wedding.published) {
        const { data: invited,error:inviteReadError } = await supabase
          .from('guests')
          .select('name, email, party_size, token, moment_access')
          .eq('wedding_id', id)
          .eq('token', inviteToken)
          .limit(1);
        if(inviteReadError)throw inviteReadError;
        if (invited && invited[0]) {
          access=invited[0];
          invite = {
            name: invited[0].name,
            email: invited[0].email,
            party_size: invited[0].party_size || 1,
            token: invited[0].token,
          };
        }
      }

      return res.status(200).json({
        wedding: {
          id: wedding.id,
          slug: wedding.slug,
          partner_a: wedding.partner_a,
          partner_b: wedding.partner_b,
          title: wedding.title,
          wedding_date: wedding.wedding_date,
          venue: wedding.venue,
          address: wedding.address,
          city: wedding.city,
          theme: wedding.theme,
          accent: wedding.accent,
          display_font: wedding.display_font,
          body_font: wedding.body_font,
          hero_image: wedding.hero_image,
          published: wedding.published,
          rsvp_deadline: wedding.rsvp_deadline,
        },
        publicEnabled,
        sections: (sections.data || []).filter((s) => s.enabled),
        schedule: guestSchedule(schedule.data||[],Boolean(user&&wedding.user_id===user.id&&!user.is_anonymous),access),
        faqs: faqs.data || [],
        stats,
        invite,
      });
    }

    if (req.method === 'POST') {
      if (!service) return res.status(503).json({error:'Les services invités ne sont pas encore ouverts.'});
      const body = req.body || {};
      const slug = String(body.slug || '');
      const { data: weddings, error: weddingError } = await supabase
        .from('weddings')
        .select('*')
        .eq('slug', slug)
        .limit(1);
      if (weddingError) throw weddingError;
      const wedding = weddings && weddings[0];
      if (!wedding) return res.status(404).json({ error: 'Ce mini-site est introuvable.' });

      const limit = rateLimit(`post:${ipOf(req)}`, 30, 60_000);
      if (!limit.allowed) {
        return res.status(429).json({ error: 'Trop de requêtes, réessayez dans un instant.' });
      }

      if (body.type === 'message') {
        if (!wedding.published) {
          return res.status(403).json({ error: 'Les messages ne sont pas encore ouverts.' });
        }
        const author = String(body.author || '').trim().slice(0, 80);
        const text = String(body.body || '').trim().slice(0, 2000);
        if (!author || !text) return res.status(400).json({ error: 'Votre nom et votre message sont requis.' });
        const { data, error } = await supabase
          .from('messages')
          .insert({
            wedding_id: wedding.id,
            user_id: wedding.user_id,
            author,
            body: text,
            email: String(body.email || '').trim().slice(0, 160) || null,
            created_at: new Date().toISOString(),
          })
          .select('id, author, body, created_at')
          .single();
        if (error) throw error;
        return res.status(201).json({ message: data });
      }

      if (body.type === 'rsvp') {
        if (!wedding.published) {
          return res.status(403).json({ error: 'Les réponses ne sont pas encore ouvertes.' });
        }

        const name = String(body.name || '').trim().slice(0, 120);
        const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
        const status = body.status;
        if(!['accepted','declined','maybe'].includes(status))return res.status(400).json({error:'Réponse invalide.'});
        const token = body.token ? String(body.token).trim() : '';
        if(token&&!/^[a-zA-Z0-9_-]{10,128}$/.test(token))return res.status(403).json({error:'Lien personnel invalide.'});

        if (!name) return res.status(400).json({ error: 'Merci d’indiquer votre nom.' });
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
          return res.status(400).json({ error: 'Merci d’indiquer une adresse e-mail valide.' });

        // 1. Mise à jour : uniquement via le lien d’invitation personnel.
        if (token) {
          const { data: invitedRows,error:inviteError } = await supabase
            .from('guests')
            .select('*')
            .eq('wedding_id', wedding.id)
            .eq('token', token)
            .limit(1);
          if(inviteError)throw inviteError;
          const guest = invitedRows && invitedRows[0];
          if (!guest) {
            return res.status(403).json({
              error: 'Ce lien d’invitation n’est plus valide. Utilisez le formulaire pour répondre.',
            });
          }
          const invitedMax = Math.max(1, Number(guest.party_size) || 1);
          const requested = Number(body.party_size??1);
          if(!Number.isInteger(requested)||requested<1||requested>invitedMax)return res.status(400).json({error:'Nombre de personnes supérieur à l’invitation ou invalide.'});
          const payload = {
            name,
            email: guest.email || email,
            status,
            party_size: status==='declined'?guest.party_size:requested,
            ...(status==='declined'?{table_id:null}:{}),
            meal: status==='declined'?null:String(body.meal || '').trim().slice(0, 40) || null,
            allergies: status==='declined'?null:String(body.allergies || '').trim().slice(0, 400) || null,
            song_request: status==='declined'?null:String(body.song_request || '').trim().slice(0, 200) || null,
            message: String(body.message || '').trim().slice(0, 2000) || null,
            phone: String(body.phone || '').trim().slice(0, 40) || (guest.phone || null),
          };
          const { data:changed,error } = await supabase
            .from('guests')
            .update(payload)
            .eq('id', guest.id)
            .eq('wedding_id', wedding.id).eq('token',token).select('id');
          if (error) throw error;
          if(!changed?.length)return res.status(409).json({error:'Invitation modifiée. Rechargez votre lien.'});
          return res.status(201).json({ ok: true, status, name, updated: true });
        }

        // 2. Sans jeton : on ne modifie JAMAIS une réponse existante.
        const { data: existingRows,error:existingError } = await supabase
          .from('guests')
          .select('id, token, name')
          .eq('wedding_id', wedding.id)
          .ilike('email', email)
          .limit(1);
        if(existingError)throw existingError;
        if (existingRows && existingRows[0]) {
          return res.status(409).json({
            error:
              'Une réponse existe déjà pour cette adresse. Utilisez votre lien d’invitation personnel pour la modifier.',
          });
        }

        const payload = {
          name,
          email,
          status,
          party_size: Math.max(1, Math.min(1, Number(body.party_size) || 1)),
          meal: String(body.meal || '').trim().slice(0, 40) || null,
          allergies: String(body.allergies || '').trim().slice(0, 400) || null,
          song_request: String(body.song_request || '').trim().slice(0, 200) || null,
          message: String(body.message || '').trim().slice(0, 2000) || null,
          phone: String(body.phone || '').trim().slice(0, 40) || null,
        };

        const { data: created, error } = await supabase
          .from('guests')
          .insert({
            ...payload,
            wedding_id: wedding.id,
            user_id: wedding.user_id,
            group_name: 'Réponse spontanée',
            side: 'Autre',
            plus_one: false,
            table_id: null,
            is_vip: false,
            token: crypto.randomUUID().replace(/-/g,'')+crypto.randomUUID().replace(/-/g,''),
            created_at: new Date().toISOString(),
          })
          .select('id')
          .single();
        if (error) throw error;
        return res.status(201).json({ ok: true, status, name, id: created.id });
      }

      return res.status(400).json({ error: 'Type de requête inconnu.' });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error('site API error:', err);
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
}

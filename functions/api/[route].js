/**
 * Cloudflare Pages Function : adaptateur des routes API Vercel.
 * Les handlers métier (api/*.js) restent la source unique de vérité.
 *
 * Routes exposées :
 *   /api/site · /api/studio · /api/upload · /api/media
 *   /api/provider · /api/team · /api/wedding-space · /api/account · /api/universe
 */
import site from '../../api/site.js';
import studio from '../../api/studio.js';
import upload from '../../api/upload.js';
import media from '../../api/media.js';
import provider from '../../api/provider.js';
import team from '../../api/team.js';
import weddingSpace from '../../api/wedding-space.js';
import account from '../../api/account.js';
import universe from '../../api/universe.js';

const ROUTES = {
  site,
  studio,
  upload,
  media,
  provider,
  team,
  'wedding-space': weddingSpace,
  account,
  universe,
};

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const name = url.pathname.replace(/^\/api\//, '').split('/')[0];
  const handler = ROUTES[name];

  if (!handler) {
    return new Response(JSON.stringify({ error: 'Route inconnue.' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const text = await request.text();
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      body = {};
    }
  }

  const headers = {};
  const response = {
    statusCode: 200,
    body: null,
    setHeader(key, value) {
      headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      headers['Content-Type'] = 'application/json; charset=utf-8';
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    },
    end() {
      return this;
    },
  };

  try {
    await handler(
      {
        method: request.method,
        query: Object.fromEntries(url.searchParams.entries()),
        headers: Object.fromEntries(request.headers.entries()),
        body,
        runtimeEnv: { authConfigEnv: {NEXT_PUBLIC_SUPABASE_URL:context.env.NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY:context.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}, UNION_PUBLIC_SITE_PILOT_ENABLED: context.env.UNION_PUBLIC_SITE_PILOT_ENABLED, UNION_PUBLIC_SITE_PILOT_TARGET: context.env.UNION_PUBLIC_SITE_PILOT_TARGET, UNION_BOOKING_PRIVATE_ENABLED: context.env.UNION_BOOKING_PRIVATE_ENABLED, UNION_RELATION_PILOT_ENABLED: context.env.UNION_RELATION_PILOT_ENABLED },
      },
      response,
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err?.message || 'Erreur serveur' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let payload = null;
  if (response.body !== null && response.body !== undefined) {
    const isBinary =
      response.body instanceof ArrayBuffer ||
      ArrayBuffer.isView(response.body) ||
      typeof response.body === 'string';
    payload = isBinary ? response.body : JSON.stringify(response.body);
  }

  return new Response(payload, { status: response.statusCode, headers });
}

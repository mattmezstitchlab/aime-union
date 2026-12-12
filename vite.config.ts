import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const plugins = [react(), tailwindcss()];
  try {
    // @ts-ignore
    const m = await import('./.vite-source-tags.js');
    plugins.push(m.sourceTags());
  } catch {}

  const env = loadEnv(mode, process.cwd(), ['VITE_', 'NEXT_PUBLIC_']);
  // Wrangler bindings may only be synchronized after the Pages build.
  // Read the two public values explicitly on the restricted pilot branch.
  // Never inject privileged keys or enable the production build here.
  const previewDefines: Record<string, string> = {};
  if (process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'union-auth-preview' && !process.env.UNION_ENV_DIR) {
    const { readFileSync } = await import('node:fs');
    const config = readFileSync('wrangler.toml', 'utf8');
    const block = config.split(/^\[env\.preview\.vars\]\s*$/m)[1]?.split(/^\[/m)[0] ?? '';
    const readPublic = (name: string) => {
      const match = block.match(new RegExp('^' + name + '\\s*=\\s*"([^"]+)"\\s*
  for (const [key, value] of Object.entries(env)) {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value);
  }

  return {
    plugins,
    // Permet un build autonome : UNION_ENV_DIR pointe vers un dossier vide,
    // donc aucun fichier .env local n’est chargé (bundle sans URL de base).
    ...(process.env.UNION_ENV_DIR ? { envDir: process.env.UNION_ENV_DIR } : {}),
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: { ...processEnvDefines, ...previewDefines },
  };
})
, 'm'));
      return match?.[1] ?? '';
    };
    const url = readPublic('VITE_SUPABASE_URL');
    const key = readPublic('VITE_SUPABASE_ANON_KEY');
    if (url !== 'https://chkpbwpxwtrorxkzijwi.supabase.co' || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
      throw new Error('UNION preview public Supabase configuration missing or invalid');
    }
    previewDefines['import.meta.env.VITE_SUPABASE_URL'] = JSON.stringify(url);
    previewDefines['import.meta.env.VITE_SUPABASE_ANON_KEY'] = JSON.stringify(key);
    console.info('[UNION preview] Public Supabase build configuration present (2/2).');
  }

  const processEnvDefines: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value);
  }

  return {
    plugins,
    // Permet un build autonome : UNION_ENV_DIR pointe vers un dossier vide,
    // donc aucun fichier .env local n’est chargé (bundle sans URL de base).
    ...(process.env.UNION_ENV_DIR ? { envDir: process.env.UNION_ENV_DIR } : {}),
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: processEnvDefines,
  };
})

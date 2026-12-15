import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const plugins = [react(), tailwindcss()];
  try {
    // @ts-expect-error module optionnel absent du dépôt
    const m = await import('./.vite-source-tags.js');
    plugins.push(m.sourceTags());
  } catch {
    // plugin optionnel non installé — rien à faire
  }

  const env = loadEnv(mode, process.cwd(), ['VITE_', 'NEXT_PUBLIC_']);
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
    // Hôte du prévisualiseur Arena autorisé (dev uniquement).
    server: { allowedHosts: true as const },
  };
})

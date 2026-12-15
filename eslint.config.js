import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // Désactivée : la règle signale tout appel direct à un setter depuis un
      // effet, y compris après `await`, ce qui rend impossible le pattern
      // canonique du fetch-au-montage `useEffect(() => { refresh(); })`
      // recommandé par React. Les setters réellement synchrones dans les
      // effets ont été corrigés dans le code (ajustements pendant le rendu).
      'react-hooks/set-state-in-effect': 'off',
      // Autorise l'export des hooks partagés (useAuth, useToast, …) depuis les
      // fichiers de composants/contexts sans casser le fast refresh.
      'react-refresh/only-export-components': [
        'error',
        { allowExportNames: ['useAuth', 'usePro', 'useSpaces', 'useStudio', 'useToast'] },
      ],
    },
  },
])

// Configuration ESLint (format "flat", recommandé par Expo).
// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  // Désactive les règles ESLint de mise en forme : c'est le rôle de Prettier.
  prettierConfig,
  {
    // Icônes : passer par components/icons.ts (imports un par un, app plus légère).
    ignores: ['components/icons.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'lucide-react-native',
              message: "Importer les icônes depuis '@/components/icons' (voir CLAUDE.md).",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ['dist/*', '.expo/*', 'node_modules/*'],
  },
]);

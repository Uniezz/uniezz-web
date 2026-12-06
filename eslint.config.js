import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist', 'public/vendor', 'src/routeTree.gen.ts']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
      globals: globals.browser,
    },
  },
  {
    // beUI (https://beui.dev) is copied in as written; it predates the React Compiler rules we hold our own code to.
    files: [
      'src/ui/components/{UITabs,UISwitch,UITooltip,UITable,UICheckbox,UICard,UIModal,UITextField}/**',
      'src/hooks/{useMessages,useDismiss,useTapGesture,useHoverGesture,useFocusTrap}.ts*',
      'src/utils/{ease,touch,layers,mergeRefs,focusable,scrollLock}.ts',
    ],
    rules: {
      'no-useless-assignment': 'off',
      'react-hooks/exhaustive-deps': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/incompatible-library': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);

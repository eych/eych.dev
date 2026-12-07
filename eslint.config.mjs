import js from '@eslint/js'
import nextPlugin from '@next/eslint-plugin-next'
import vitest from '@vitest/eslint-plugin'
import eslintConfigPrettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import typescriptEslint from 'typescript-eslint'

export default [
  js.configs.recommended,
  ...typescriptEslint.configs.strictTypeChecked,
  ...typescriptEslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
  },
  reactHooks.configs.flat.recommended,
  {
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      ...eslintConfigPrettier.rules,
    },
  },
  {
    ignores: ['**/node_modules/**', '**/.pnpm-store/**', '**/.next/**', '**/out/**', '**/public/**', 'next-env.d.ts'],
  },
  {
    // Config files are outside the TypeScript project, so lint them without type information.
    files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
    ...typescriptEslint.configs.disableTypeChecked,
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    plugins: {
      vitest,
    },
    rules: {
      ...vitest.configs.recommended.rules,
      '@typescript-eslint/unbound-method': 'off',
    },
  },
]

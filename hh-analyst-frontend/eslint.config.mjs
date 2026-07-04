import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import playwright from 'eslint-plugin-playwright'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import testingLibrary from 'eslint-plugin-testing-library'
import unusedImports from 'eslint-plugin-unused-imports'
import vitest from '@vitest/eslint-plugin'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const pagesFiles = ['src/pages/**/*.{ts,tsx}']
const widgetsFiles = ['src/widgets/**/*.{ts,tsx}']
const featuresFiles = ['src/features/**/*.{ts,tsx}']
const entitiesFiles = ['src/entities/**/*.{ts,tsx}']
const sharedFiles = ['src/shared/**/*.{ts,tsx}']
const appImports = ['@app', '@app/*']
const pagesImports = ['@pages', '@pages/*']
const widgetsImports = ['@widgets', '@widgets/*']
const featuresImports = ['@features', '@features/*']
const entitiesImports = ['@entities', '@entities/*']
const sharedImports = ['@shared', '@shared/*']

const restrictedBrowserApis = [
  {
    selector: "CallExpression[callee.name='fetch']",
    message: 'Use shared/api instead of direct fetch calls.',
  },
  {
    selector: "MemberExpression[object.name='window'][property.name='fetch']",
    message: 'Use shared/api instead of direct fetch calls.',
  },
  {
    selector: "Identifier[name='localStorage']",
    message: 'Use shared/lib/storage instead of direct localStorage access.',
  },
  {
    selector: "Identifier[name='sessionStorage']",
    message: 'Use shared/lib/storage instead of direct sessionStorage access.',
  },
]

const restrictImports = (patterns) => ({
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns,
      },
    ],
  },
})

export default tseslint.config(
  {
    ignores: ['dist', 'coverage', 'node_modules', 'playwright-report', 'test-results'],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ['**/*.{ts,tsx}'],
  })),
  ...tseslint.configs.stylisticTypeChecked.map((config) => ({
    ...config,
    files: ['**/*.{ts,tsx}'],
  })),
  prettier,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2023,
      globals: {
        ...globals.browser,
        ...globals.es2023,
      },
      parserOptions: {
        project: ['./tsconfig.app.json', './tsconfig.node.json', './tsconfig.test.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y': jsxA11y,
      'unused-imports': unusedImports,
      'simple-import-sort': simpleImportSort,
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      'array-callback-return': 'error',
      'consistent-return': 'error',
      curly: ['error', 'all'],
      eqeqeq: ['error', 'always'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-syntax': ['error', ...restrictedBrowserApis],
      'react-refresh/only-export-components': ['error', { allowConstantExport: true }],
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            ['^react$', '^react', '^@?\\w'],
            [
              '^@app(/.*|$)',
              '^@pages(/.*|$)',
              '^@widgets(/.*|$)',
              '^@features(/.*|$)',
              '^@entities(/.*|$)',
              '^@shared(/.*|$)',
            ],
            ['^\\.\\.(?!/?$)', '^\\.\\./?$'],
            ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'],
            ['^.+\\.s?css$'],
          ],
        },
      ],
      'unused-imports/no-unused-imports': 'error',
      '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  {
    files: pagesFiles,
    ...restrictImports([...appImports, ...pagesImports]),
  },
  {
    files: widgetsFiles,
    ...restrictImports([...appImports, ...pagesImports, ...widgetsImports]),
  },
  {
    files: featuresFiles,
    ...restrictImports([...appImports, ...pagesImports, ...widgetsImports, ...featuresImports]),
  },
  {
    files: entitiesFiles,
    ...restrictImports([
      ...appImports,
      ...pagesImports,
      ...widgetsImports,
      ...featuresImports,
      ...entitiesImports,
    ]),
  },
  {
    files: sharedFiles,
    ...restrictImports([
      ...appImports,
      ...pagesImports,
      ...widgetsImports,
      ...featuresImports,
      ...entitiesImports,
      ...sharedImports,
    ]),
  },
  {
    files: [
      'src/shared/api/**/*.{ts,tsx}',
      'src/shared/lib/storage/**/*.{ts,tsx}',
      'src/app/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
  {
    files: ['src/**/*.{test,spec}.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...vitest.environments.env.globals,
      },
    },
    plugins: {
      vitest,
      'testing-library': testingLibrary,
    },
    rules: {
      ...vitest.configs.recommended.rules,
      ...testingLibrary.configs.react.rules,
      'vitest/expect-expect': 'error',
      'vitest/no-disabled-tests': 'error',
      'testing-library/no-debugging-utils': 'error',
      'no-restricted-syntax': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['tests/e2e/**/*.{ts,tsx}', '**/*.e2e.{ts,tsx}'],
    plugins: {
      playwright,
    },
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'no-restricted-syntax': 'off',
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': 'error',
      'react-hooks/rules-of-hooks': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['tests/**/*.{ts,tsx}', 'vitest.setup.ts'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
)

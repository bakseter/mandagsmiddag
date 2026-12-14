import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

export default defineConfig([
    globalIgnores(['dist']),
    {
        files: ['**/*.{ts,tsx}'],
        extends: [
            js.configs.all,
            tseslint.configs.strictTypeChecked,
            {
                languageOptions: {
                    parserOptions: {
                        projectService: true,
                    },
                },
            },
            tseslint.configs.stylisticTypeChecked,
            reactHooks.configs.flat.recommended,
            reactRefresh.configs.vite,
        ],
        plugins: {
            unicorn: eslintPluginUnicorn.configs.recommended,
            'simple-import-sort': simpleImportSort,
        },
        languageOptions: {
            ecmaVersion: 2020,
            globals: globals.browser,
        },
        rules: {
            'sort-keys': 'off',
            'one-var': 'off',
            'no-ternary': 'off',
            '@typescript-eslint/no-invalid-void-type': 'off', // used by RTK Query
            'max-lines-per-function': 'off',
            'max-lines': [
                'error',
                {
                    max: 400,
                },
            ],
            'no-warning-comments': 'off',
            complexity: 'off',
            'no-console': 'warn',
            'class-methods-use-this': 'warn', // TODO: don't use classes and enable this again
            'no-magic-numbers': 'off',
            'unicorn/no-null': 'off',
            'sort-imports': 'off',
            'simple-import-sort/imports': 'error',
            'simple-import-sort/exports': 'error',
            'max-statements': [
                'error',
                {
                    max: 20,
                },
            ],
            'max-params': [
                'error',
                {
                    max: 4,
                },
            ],
        },
    },
    {
        // Test files and fixtures are exempt from the strict style caps.
        files: ['**/*.test.ts', '**/*.test.tsx', '**/test-fixtures.ts'],
        rules: {
            'max-lines': 'off',
            'max-statements': 'off',
            'max-params': 'off',
            'id-length': 'off',
            'capitalized-comments': 'off',
            'init-declarations': 'off',
            'no-magic-numbers': 'off',
            'no-nested-ternary': 'off',
            'no-inline-comments': 'off',
            'no-duplicate-imports': 'off',
            'require-unicode-regexp': 'off',
            'simple-import-sort/imports': 'off',
            'simple-import-sort/exports': 'off',
            'prefer-destructuring': 'off',
            '@typescript-eslint/no-non-null-assertion': 'off',
            '@typescript-eslint/no-unnecessary-condition': 'off',
            '@typescript-eslint/no-unnecessary-type-assertion': 'off',
            '@typescript-eslint/restrict-template-expressions': 'off',
            'unicorn/no-array-for-each': 'off',
        },
    },
]);

import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
    js.configs.recommended,
    tseslint.configs.strict,
    reactHooks.configs.flat.recommended,
    { files: ['scripts/**', 'e2e/**'], languageOptions: { globals: globals.node } },
    {
        // The engine holds the rules of the game: same input, same output, no browser needed.
        files: ['resources/js/engine/**'],
        rules: {
            'no-restricted-imports': [
                'error',
                { patterns: ['react', 'react-dom', 'react/*', '**/storage/*', '**/ui/*'] },
            ],
            'no-restricted-globals': [
                'error',
                'window',
                'document',
                'localStorage',
                'navigator',
                'performance',
                'crypto',
                'globalThis',
                'self',
                'fetch',
            ],
            'no-restricted-syntax': [
                'error',
                {
                    selector: "MemberExpression[object.name='Math'][property.name='random']",
                    message: 'Pass randomness in as an argument.',
                },
                {
                    selector: "MemberExpression[object.name='Date'][property.name='now']",
                    message: 'Pass the date in as an argument.',
                },
                { selector: "CallExpression[callee.name='Date']", message: 'Pass the date in as an argument.' },
                {
                    selector: "NewExpression[callee.name='Date'][arguments.length=0]",
                    message: 'Pass the date in as an argument.',
                },
            ],
        },
    },
);

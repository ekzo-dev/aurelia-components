'use strict';

const path = require('path');
const thisDir = path.resolve(__dirname);

module.exports = {
  root: true,
  ignorePatterns: ['!**/*'],
  plugins: ['@ekzo-dev/eslint-config'],
  extends: [
    // "plugin:@ekzo-dev/eslint-config/nx-recommended",
    'plugin:@ekzo-dev/eslint-config/javascript-recommended',
    'plugin:@ekzo-dev/eslint-config/typescript-recommended',
    'plugin:@ekzo-dev/eslint-config/aurelia-recommended',
    'plugin:@ekzo-dev/eslint-config/storybook-recommended',
    'plugin:@ekzo-dev/eslint-config/jest-recommended',
    'plugin:@ekzo-dev/eslint-config/prettier-recommended',
    'plugin:@ekzo-dev/eslint-config/rules-recommended',
  ],
  parserOptions: {
    project: path.join(thisDir, 'tsconfig.json'),
    tsconfigRootDir: thisDir,
    ecmaVersion: 2021,
  },
  overrides: [
    {
      files: ['examples/bootstrap/src/**/*.ts'],
      parserOptions: { project: path.join(thisDir, 'examples/bootstrap/tsconfig.json') },
    },
    {
      files: ['.storybook/*.ts'],
      rules: {
        'node/no-missing-import': [
          'error',
          { allowModules: ['storybook', 'monaco-editor', '@ekzo-dev/bootstrap', '@ekzo-dev/bootstrap-addons'] },
        ],
      },
    },
    {
      // eslint-plugin-node resolves files, not package export maps. The
      // standalone install checks these subpaths against the actual archives.
      files: ['packages/bootstrap-addons/src/**/*.ts', 'examples/bootstrap/src/**/*.ts'],
      rules: {
        'node/no-missing-import': ['error', { allowModules: ['@ekzo-dev/bootstrap', '@ekzo-dev/bootstrap-addons'] }],
      },
    },
  ],
  rules: {
    'node/no-unsupported-features/es-syntax': 'warn',
    '@typescript-eslint/ban-ts-comment': 'warn',
  },
};

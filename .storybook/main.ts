import type { StorybookConfig } from 'storybook/internal/types';

import { type InlineConfig, mergeConfig } from 'vite';

import { templateText } from '../template-text.mjs';

const config: StorybookConfig & { viteFinal?: (config: InlineConfig) => InlineConfig | Promise<InlineConfig> } = {
  stories: [
    '../packages-adapters/bootstrap/**/*.stories.ts',
    '../packages-adapters/vanilla-jsoneditor/**/*.stories.ts',
    '../packages-adapters/monaco-editor/**/*.stories.ts',
    '../packages-adapters/sortable/**/*.stories.ts',
    '../packages-adapters/bs-stepper/**/*.stories.ts',
    '../packages/bootstrap-addons/**/*.stories.ts',
  ],
  addons: ['@storybook/addon-links'],
  framework: {
    name: '@aurelia/storybook',
    options: {},
  },
  core: {
    builder: '@storybook/builder-vite',
  },
  viteFinal: (viteConfig: InlineConfig) => {
    // The renderer preset excludes runtime-html alone. In Aurelia RC.0 that
    // splits the DI kernel: the template compiler loses the active container.
    const { optimizeDeps } = viteConfig;

    if (optimizeDeps?.exclude) {
      optimizeDeps.exclude = optimizeDeps.exclude.filter((dep) => dep !== '@aurelia/runtime-html');
    }

    return mergeConfig(viteConfig, {
      // Lower standard decorators in example source, as in the standalone app.
      esbuild: { target: 'es2022' },
      define: {
        'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'development'),
      },
      plugins: [templateText],
      css: {
        preprocessorOptions: {
          scss: {
            silenceDeprecations: ['import', 'color-functions', 'global-builtin', 'if-function'],
          },
        },
      },
    });
  },
};

export default config;

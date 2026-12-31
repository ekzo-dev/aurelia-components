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
    // Ensure problematic Aurelia deps are excluded from pre-bundling.
    viteConfig.optimizeDeps = viteConfig.optimizeDeps ?? {};
    viteConfig.optimizeDeps.exclude = Array.from(
      new Set([...(viteConfig.optimizeDeps.exclude ?? []), '@aurelia/runtime-html'])
    );

    return mergeConfig(viteConfig, {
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

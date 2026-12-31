import { defineConfig } from 'vite';

export default defineConfig({
  // Compile standard decorators in development too.
  esbuild: { target: 'es2022' },
  // These packages ship TypeScript. Let Vite process their templates and Sass.
  optimizeDeps: { exclude: ['@ekzo-dev/bootstrap', '@ekzo-dev/bootstrap-addons', '@ekzo-dev/toolkit'] },
  plugins: [
    {
      name: 'aurelia-templates',
      enforce: 'pre',
      resolveId(id, importer, options) {
        // Leave the HTML entry alone. Imported templates need their original binding order.
        if (importer && !options.isEntry && !options.scan && id.endsWith('.html')) {
          return this.resolve(id + '?raw', importer);
        }
      },
    },
  ],
  css: {
    preprocessorOptions: {
      scss: { silenceDeprecations: ['import', 'color-functions', 'global-builtin', 'if-function'] },
    },
  },
});

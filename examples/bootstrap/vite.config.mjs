import { defineConfig } from 'vite';

export default defineConfig({
  // Vite's dev default may leave standard decorators in the app source.
  esbuild: { target: 'es2022' },
  build: {
    sourcemap: true,
    rollupOptions: {
      input: [
        'index.html',
        'basic.html',
        'actions.html',
        'fields.html',
        'travel-time.html',
        'choices.html',
        'controls.html',
        'navigation.html',
        'dialogs.html',
      ],
    },
  },
});

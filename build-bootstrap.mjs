// Run from either package. Keep peer instances external and template text
// intact; consumers do not need an Aurelia HTML loader or a Sass pipeline.
import { execFileSync } from 'node:child_process';
import { appendFile, copyFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { compile } from 'sass';
import { build } from 'vite';
import { templateText } from './template-text.mjs';

const require = createRequire(import.meta.url);
const toolkit = dirname(require.resolve('@ekzo-dev/toolkit')).replaceAll('\\', '/') + '/';
const manifest = JSON.parse(await readFile('package.json', 'utf8'));
const entries = Object.values(manifest.exports)
  .filter((entry) => entry.types)
  .map((entry) => entry.default.slice('./dist/'.length, -3));
const dependencies = Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies });

await build({
  configFile: false,
  // Keep stdout parseable for npm pack --json when invoked via prepack.
  logLevel: 'warn',
  plugins: [templateText],
  build: {
    target: 'es2021',
    minify: false,
    lib: {
      entry: Object.fromEntries(entries.map((name) => [name, 'src/' + name + '.ts'])),
      formats: ['es'],
      fileName: (_, name) => name + '.js',
    },
    rollupOptions: {
      // Toolkit ships TypeScript. Compile its helpers here, but never pull a
      // second Aurelia runtime into the adapter via a workspace import.
      // Only imported binding helpers/converters participate. Sibling
      // decorators in the toolkit barrel are not global registrations.
      treeshake: {
        moduleSideEffects: (id) => id !== '@aurelia/runtime' && !id.startsWith(toolkit),
      },
      external: (id) =>
        id.startsWith('@aurelia/') || dependencies.some((dep) => id === dep || id.startsWith(dep + '/')),
    },
  },
});
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', 'tsconfig.build.json'], {
  stdio: 'inherit',
});
await copyFile('src/styles.css', 'dist/styles.css');

if (manifest.name === '@ekzo-dev/bootstrap') {
  // Read only Bootstrap's breakpoint helpers, never another copy of its CSS.
  const layout = compile('src/components/navbar/inline.scss', {
    loadPaths: [dirname(require.resolve('bootstrap/scss/bootstrap.scss'))],
  });
  await appendFile('dist/styles.css', '\n' + layout.css + '\n');
}

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const example = fileURLToPath(new URL('.', import.meta.url));
const root = fileURLToPath(new URL('../../', import.meta.url));
const app = mkdtempSync(join(tmpdir(), 'aurelia-bootstrap-'));
const names = ['@ekzo-dev/bootstrap', '@ekzo-dev/bootstrap-addons'];
const workspaces = names.map((name) => '--workspace=' + name);

function npm(cwd, args, capture = false) {
  // Use the npm that started this script, including on Windows.
  return execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['inherit', capture ? 'pipe' : 'inherit', 'inherit'],
  });
}

console.log(`Preparing ${app}`);
const args = ['pack', '--json', '--ignore-scripts', '--pack-destination', app, ...workspaces];
const packs = JSON.parse(npm(root, args, true));

// Keep file: dependencies stable across package versions.
for (const { name, filename } of packs) {
  renameSync(join(app, filename), join(app, basename(name) + '.tgz'));
}

for (const file of [
  'package.json',
  'tsconfig.json',
  'index.html',
  'src',
  'vite.config.mjs',
  'playwright.config.mjs',
  'booking.spec.mjs',
]) {
  cpSync(join(example, file), join(app, file), { recursive: true });
}

npm(app, ['install', '--ignore-scripts', '--package-lock', '--no-audit', '--no-fund']);

// A published package can have the same version as an unmerged change.
const { packages } = JSON.parse(readFileSync(join(app, 'package-lock.json'), 'utf8'));
for (const name of [
  ...names,
  'aurelia',
  '@aurelia/dialog',
  '@aurelia/kernel',
  '@aurelia/runtime',
  '@aurelia/runtime-html',
  'bootstrap',
]) {
  const path = 'node_modules/' + name;
  assert.deepEqual(
    Object.keys(packages).filter((key) => key.endsWith(path)),
    [path],
    `Expected a single ${name}`
  );
}
for (const { name, integrity } of packs) {
  assert.equal(packages['node_modules/' + name].integrity, integrity, `Wrong archive for ${name}`);
}

npm(app, ['run', 'build']);
console.log(`\ncd "${app}"\nnpm start`);

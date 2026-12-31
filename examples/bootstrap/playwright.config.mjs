import { defineConfig } from '@playwright/test';

const servers = [
  { name: 'dev', command: 'npm start', port: 5174 },
  { name: 'preview', command: 'npm run preview', port: 4174 },
];

export default defineConfig({
  workers: 1,
  webServer: servers.map(({ command, port }) => ({
    command: `${command} -- --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}/`,
  })),
  projects: servers.flatMap(({ name, port }) =>
    ['chromium', 'firefox'].map((browserName) => ({
      name: `${name}-${browserName}`,
      use: { browserName, baseURL: `http://127.0.0.1:${port}/` },
    }))
  ),
});

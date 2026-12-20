import { cp, readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const fixtureDir = fileURLToPath(new URL('../fixtures/sample-site/', import.meta.url));
const assetFolders = ['uploads', 'attachments', 'og-image'];
const contentTypes = new Map([
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
  ['.txt', 'text/plain; charset=utf-8'],
]);

function fixtureAssets() {
  let enabled = false;
  const assets = {
    name: 'sorus-fixture-assets',
    config(config, { mode }) {
      const env = loadEnv(mode, config.envDir ?? config.root ?? process.cwd(), 'SORUS_');
      enabled = env.SORUS_USE_FIXTURES === '1' || !env.SORUS_DATA_URL?.trim();
      if (enabled) {
        return { define: { __SORUS_FIXTURE_DIR__: JSON.stringify(fixtureDir) } };
      }
    },
    async configureServer(server) {
      if (!enabled) return;

      // Serve only files discovered under the three fixture asset directories.
      const files = new Map();
      for (const folder of assetFolders) {
        const entries = await readdir(join(fixtureDir, folder), { withFileTypes: true, recursive: true });
        for (const entry of entries) {
          if (!entry.isFile()) continue;
          const file = join(entry.parentPath, entry.name);
          const route = '/' + relative(fixtureDir, file).split(sep).map(encodeURIComponent).join('/');
          files.set(route, file);
        }
      }
      server.middlewares.use((request, response, next) => {
        const file = files.get(request.url?.split('?', 1)[0]);
        if (!file || (request.method !== 'GET' && request.method !== 'HEAD')) return next();
        readFile(file).then((body) => {
          response.setHeader('Content-Type', contentTypes.get(extname(file)) ?? 'application/octet-stream');
          response.setHeader('Content-Length', body.byteLength);
          response.end(request.method === 'HEAD' ? undefined : body);
        }, next);
      });
    },
  };

  return {
    name: 'sorus-fixture-assets',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({ vite: { plugins: [assets] } });
      },
      'astro:build:done': async ({ dir }) => {
        if (!enabled) return;
        await Promise.all(assetFolders.map((folder) =>
          cp(join(fixtureDir, folder), new URL(folder + '/', dir), { recursive: true })));
      },
    },
  };
}

function draftPreview() {
  let development = false;
  return {
    name: 'sorus-draft-preview',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        development = command === 'dev';
        if (!development) return;
        updateConfig({
          vite: {
            plugins: [{
              name: 'sorus-preview-request-log',
              configureServer(server) {
                server.middlewares.use((request, response, next) => {
                  const url = request.url ?? '';
                  const queryStart = url.indexOf('?');
                  if (queryStart >= 0 && new URLSearchParams(url.slice(queryStart + 1)).has('sorus_preview')) {
                    // Vite's verbose timing logger reads request.url on response.end().
                    const end = response.end;
                    response.end = function (...args) {
                      request.url = url.slice(0, queryStart);
                      return end.apply(this, args);
                    };
                  }
                  next();
                });
              },
            }],
          },
        });
      },
      'astro:route:setup': ({ route }) => {
        // Astro clears the query string when serving a prerendered route.
        if (development && route.component === 'src/pages/preview.astro') route.prerender = false;
      },
    },
  };
}

export default defineConfig({
  output: 'static',
  integrations: [fixtureAssets(), draftPreview()],
});

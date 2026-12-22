import { cp, readdir, readFile, stat } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import { assertBuildDataSource, displayDataUrl, resolveFixtureSet } from './src/lib/sorus-client.ts';
import { getDesignPreset } from './src/lib/sorus-design.ts';

const assetFolders = ['uploads', 'attachments', 'og-image'];
const contentTypes = new Map([
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
  ['.txt', 'text/plain; charset=utf-8'],
]);

function sorusSite() {
  let fixtureDir;
  let building = false;
  let dataSource;
  const assets = {
    name: 'sorus-site',
    config(config, { mode }) {
      const env = loadEnv(mode, config.envDir ?? config.root ?? process.cwd(), 'SORUS_');
      const sample = getDesignPreset(env.SORUS_SAMPLE ?? '');
      if (building) assertBuildDataSource(env.SORUS_DATA_URL, env.SORUS_USE_FIXTURES);
      const dataUrl = env.SORUS_DATA_URL?.trim();
      const fixtureSet = env.SORUS_USE_FIXTURES === '1' || !dataUrl
        ? resolveFixtureSet(env.SORUS_FIXTURE_SET)
        : undefined;
      fixtureDir = fixtureSet
        ? fileURLToPath(new URL(`../fixtures/${fixtureSet}/`, import.meta.url))
        : undefined;
      dataSource = fixtureSet
        ? `サンプル（fixtures/${fixtureSet}）`
        : displayDataUrl(dataUrl) || 'SORUS_DATA_URL（URL を読み取れません）';
      return {
        define: {
          'import.meta.env.SORUS_SAMPLE': JSON.stringify(sample),
          ...(fixtureDir && { __SORUS_FIXTURE_DIR__: JSON.stringify(fixtureDir) }),
        },
        resolve: {
          alias: {
            'sorus-design-preset.css': fileURLToPath(new URL(`../samples/${sample}/style.css`, import.meta.url)),
          },
        },
      };
    },
    async configureServer(server) {
      if (!fixtureDir) return;

      // Serve only files discovered under the three fixture asset directories.
      const files = new Map();
      for (const folder of assetFolders) {
        const directory = join(fixtureDir, folder);
        if (!(await stat(directory, { throwIfNoEntry: false }))) continue;
        const entries = await readdir(directory, { withFileTypes: true, recursive: true });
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
    name: 'sorus-site',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        building = command === 'build';
        updateConfig({ vite: { plugins: [assets] } });
      },
      'astro:server:start': ({ logger }) => {
        logger.info(`データ元: ${dataSource}`);
      },
      'astro:build:done': async ({ dir }) => {
        if (!fixtureDir) return;
        await Promise.all(assetFolders.map(async (folder) => {
          const source = join(fixtureDir, folder);
          if (await stat(source, { throwIfNoEntry: false })) {
            await cp(source, new URL(folder + '/', dir), { recursive: true });
          }
        }));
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
  integrations: [sorusSite(), draftPreview()],
});

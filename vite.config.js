import { defineConfig, loadEnv } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { krogerApi } from './server/kroger.js';
import { version } from './package.json' with { type: 'json' };

process.env.VITE_VERSION = version; // index.html shows it in the footer

export default defineConfig(({ mode }) => {
  const api = krogerApi(loadEnv(mode, process.cwd(), 'KROGER_'));
  return {
    plugins: [viteSingleFile(), {
      name: 'live-prices',
      configureServer: (server) => { server.middlewares.use(api); },
      configurePreviewServer: (server) => { server.middlewares.use(api); },
    }],
  };
});

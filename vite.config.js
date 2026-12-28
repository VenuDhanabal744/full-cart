import { defineConfig, loadEnv } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { krogerApi } from './server/kroger.js';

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

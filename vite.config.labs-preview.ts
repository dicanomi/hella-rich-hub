import { mergeConfig } from 'vite';
import config from './vite.config.cloudflare.ts';
export default mergeConfig(config, {
  server: { host: '127.0.0.1', port: 4211, strictPort: true },
  optimizeDeps: { entries: ['index.html'] },
});

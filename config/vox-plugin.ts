import { build } from 'esbuild';
import path from 'node:path';
import type { Plugin } from 'vite';

// One classic deferred script avoids cross-release module graphs in Safari.
export function voxInstrument(): Plugin {
  let root = '';
  const compile = () => build({
    entryPoints: [path.join(root, 'src/vox/instrument.js')], bundle: true,
    write: false, format: 'iife', target: 'safari16.4', minify: true,
  });
  return {
    name: 'vox-instrument',
    configResolved(config) { root = config.root; },
    async generateBundle() {
      const result = await compile();
      this.emitFile({ type: 'asset', fileName: 'hella-vox-app/instrument.js', source: result.outputFiles[0].text });
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== '/hella-vox-app/instrument.js') return next();
        try {
          const result = await compile();
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-store');
          res.end(result.outputFiles[0].text);
        } catch (error) { next(error); }
      });
    },
  };
}

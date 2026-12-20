import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';

// Keep the standalone source and its relative assets in /radio/. The iframe
// needs a separate directory because Pages canonicalizes index.html URLs.
export function radioEmbed(): Plugin {
  let root = '';
  const document = async () => (await readFile(path.join(root, 'public/radio/index.html'), 'utf8'))
    .replace('<head>', '<head>\n<base href="/radio/">');
  return {
    name: 'radio-embed',
    configResolved(config) { root = config.root; },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'radio-embed/index.html', source: await document() });
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== '/radio-embed/') return next();
        try {
          res.setHeader('Content-Type', 'text/html');
          res.end(await document());
        } catch (error) { next(error); }
      });
    },
  };
}

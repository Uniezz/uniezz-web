import { fileURLToPath, URL } from 'node:url';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';

import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { fileViewerRenderers } from '@file-viewer/vite-plugin';
import { proxyApi } from './server/sessionProxy.ts';
export default defineConfig(({ mode }) => ({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      quoteStyle: 'single',
      generatedRouteTree: './src/routeTree.gen.ts',
    }),
    tailwindcss(),
    react({ compiler: true }),
    fileViewerRenderers({
      renderers: ['image', 'pdf'],
      copyAssets: true,
      inject: false,
      chunkStrategy: 'none',
    }),
    {
      name: 'api-session-proxy',
      configureServer(server) {
        server.middlewares.use('/api', (req, res) => {
          void (async () => {
            try {
              const url = new URL(`/api${req.url ?? ''}`, `http://${req.headers.host}`);
              const headers = new Headers();
              for (const [name, value] of Object.entries(req.headers)) {
                if (Array.isArray(value)) value.forEach((item) => headers.append(name, item));
                else if (value !== undefined) headers.set(name, value);
              }
              const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
              // a closed tab aborts the request, which ends the endless chat stream upstream too
              const aborter = new AbortController();
              res.on('close', () => aborter.abort());
              const request = new Request(url, {
                method: req.method,
                headers,
                signal: aborter.signal,
                ...(hasBody ? { body: Readable.toWeb(req) as ReadableStream, duplex: 'half' } : {}),
              } as RequestInit);
              const response = await proxyApi(
                request,
                loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL,
                true,
              );
              res.statusCode = response.status;
              response.headers.forEach((value, name) => res.setHeader(name, value));
              // streamed, not buffered: the chat's event stream never ends
              if (!response.body) {
                res.end();
                return;
              }
              // a stream cut by the abort above errors; unhandled, that error would stop the dev server
              Readable.fromWeb(response.body as WebReadableStream)
                .on('error', () => res.end())
                .pipe(res);
            } catch {
              res.statusCode = 502;
              res.end('API proxy error');
            }
          })();
        });
      },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 7711,
  },
  preview: {
    port: 7711,
  },
}));

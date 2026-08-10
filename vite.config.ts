import build from '@hono/vite-build/cloudflare-pages'
import devServer from '@hono/vite-dev-server'
import adapter from '@hono/vite-dev-server/cloudflare'
import { defineConfig } from 'vite'

// Build do backend Hono (Cloudflare Pages Functions/Worker).
// O frontend React é buildado separadamente via vite.client.config.ts.
// Uso local nesta sandbox: `npm run build` gera dist/ completo, e o serviço
// roda via `wrangler pages dev dist` (ver ecosystem.config.cjs).
export default defineConfig({
  plugins: [
    build(),
    devServer({
      adapter,
      entry: 'src/index.tsx',
    }),
  ],
})

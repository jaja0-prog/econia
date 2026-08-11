import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env, Variables } from './env'

import authRoutes from './routes/auth'
import onboardingRoutes from './routes/onboarding'
import projectsRoutes from './routes/projects'
import aiRoutes from './routes/ai'
import productsRoutes from './routes/products'
import trendsRoutes from './routes/trends'
import keywordsRoutes from './routes/keywords'
import competitorsRoutes from './routes/competitors'
import pricingRoutes from './routes/pricing'
import opportunitiesRoutes from './routes/opportunities'
import historyRoutes from './routes/history'
import dashboardRoutes from './routes/dashboard'
import settingsRoutes from './routes/settings'

const app = new Hono<{ Bindings: Env; Variables: Variables }>()

app.use('/api/*', cors())

// -------------------- API Routes --------------------
app.route('/api/auth', authRoutes)
app.route('/api/onboarding', onboardingRoutes)
app.route('/api/projects', projectsRoutes)
app.route('/api/ai', aiRoutes)
app.route('/api/products', productsRoutes)
app.route('/api/trends', trendsRoutes)
app.route('/api/keywords', keywordsRoutes)
app.route('/api/competitors', competitorsRoutes)
app.route('/api/pricing', pricingRoutes)
app.route('/api/opportunities', opportunitiesRoutes)
app.route('/api/history', historyRoutes)
app.route('/api/dashboard', dashboardRoutes)
app.route('/api/settings', settingsRoutes)

app.get('/api/health', (c) => c.json({ ok: true, data: { status: 'up' } }))

// -------------------- Static SPA --------------------
// Cloudflare Pages (Advanced Mode com _worker.js) expõe automaticamente o
// binding `env.ASSETS` para servir os arquivos gerados em dist/. Para
// qualquer rota que não seja /api/*, delegamos ao ASSETS; se o asset não
// existir (ex: rota client-side como /app/settings), servimos o index.html
// para o React Router assumir o roteamento no navegador (SPA fallback).
app.get('*', async (c) => {
  const assetResponse = await c.env.ASSETS.fetch(c.req.raw)
  if (assetResponse.status !== 404) {
    return assetResponse
  }
  const url = new URL(c.req.url)
  const indexUrl = new URL('/index.html', url.origin)
  return c.env.ASSETS.fetch(new Request(indexUrl.toString(), c.req.raw))
})

export default app

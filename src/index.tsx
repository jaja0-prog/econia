import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'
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
app.use('/static/*', serveStatic({ root: './' }))
app.use('/assets/*', serveStatic({ root: './' }))
app.use('/favicon.svg', serveStatic({ root: './' }))

// Fallback: qualquer rota não-API serve o index.html da SPA React (client-side routing)
app.get('*', serveStatic({ path: './index.html' }))

export default app

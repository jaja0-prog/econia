// ============================================================================
// Tipo de ambiente (bindings + secrets) — usado em todas as rotas Hono.
// ============================================================================

export interface Env {
  DB: D1Database
  // Binding automático do Cloudflare Pages para servir os arquivos estáticos
  // gerados em dist/ (Advanced Mode com _worker.js). Não requer configuração manual.
  ASSETS: Fetcher
  // Secrets / variáveis de ambiente (definidas via .dev.vars localmente ou
  // `wrangler secret put` em produção)
  JWT_SECRET?: string
  OPENAI_API_KEY?: string
  OPENAI_BASE_URL?: string
  MERCADOLIVRE_CLIENT_ID?: string
  MERCADOLIVRE_CLIENT_SECRET?: string
  GOOGLE_API_KEY?: string
}

export type Variables = {
  userId: string
  userPlan: 'free' | 'pro' | 'business'
  user: unknown
}

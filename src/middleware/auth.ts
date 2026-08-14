import type { Context, Next } from 'hono'
import { getCookie } from 'hono/cookie'
import { verifyJwt } from '../lib/auth/jwt'
import { getUserById } from '../lib/db/users'
import type { Env, Variables } from '../env'

export const AUTH_COOKIE_NAME = 'ecomai_session'

/**
 * Middleware que exige autenticação. Popula c.set('userId', ...) e
 * c.set('userPlan', ...) para uso nas rotas.
 */
export async function requireAuth(c: Context<{ Bindings: Env; Variables: Variables }>, next: Next) {
  const token = getCookie(c, AUTH_COOKIE_NAME)
  if (!token) {
    return c.json({ ok: false, error: 'Não autenticado.' }, 401)
  }

  const secret = c.env.JWT_SECRET || 'dev-secret-change-me'
  const payload = await verifyJwt(token, secret)
  if (!payload) {
    return c.json({ ok: false, error: 'Sessão inválida ou expirada.' }, 401)
  }

  const user = await getUserById(c.env.DB, payload.sub)
  if (!user) {
    return c.json({ ok: false, error: 'Usuário não encontrado.' }, 401)
  }

  c.set('userId', user.id)
  c.set('userPlan', user.plan)
  c.set('user', user)

  await next()
}

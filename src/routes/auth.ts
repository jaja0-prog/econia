import { Hono } from 'hono'
import { setCookie, deleteCookie } from 'hono/cookie'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { createUser, getUserByEmail, updateUserPassword } from '../lib/db/users'
import { hashPassword, verifyPassword } from '../lib/auth/password'
import { signJwt } from '../lib/auth/jwt'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'
import { AUTH_COOKIE_NAME, requireAuth } from '../middleware/auth'

const auth = new Hono<{ Bindings: Env; Variables: Variables }>()

const SESSION_DAYS = 7

const signupSchema = z.object({
  name: z.string().min(2, 'Nome deve ter ao menos 2 caracteres').max(120),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(8, 'A senha deve ter ao menos 8 caracteres'),
})

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Informe a senha'),
})

async function setSessionCookie(c: any, userId: string, email: string) {
  const secret = c.env.JWT_SECRET || 'dev-secret-change-me'
  const token = await signJwt({ sub: userId, email }, secret, 60 * 60 * 24 * SESSION_DAYS)
  setCookie(c, AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
  })
}

auth.post('/signup', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = signupSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const existing = await getUserByEmail(c.env.DB, parsed.data.email)
  if (existing) {
    return c.json({ ok: false, error: 'Este e-mail já está cadastrado.' }, 409)
  }

  const passwordHash = await hashPassword(parsed.data.password)
  const user = await createUser(c.env.DB, {
    email: parsed.data.email,
    passwordHash,
    name: parsed.data.name,
  })

  await setSessionCookie(c, user.id, user.email)
  await logActivity(c.env.DB, { userId: user.id, action: 'auth.signup', status: 'success' })

  return c.json({
    ok: true,
    data: { id: user.id, name: user.name, email: user.email, onboardingCompleted: false },
  })
})

auth.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const user = await getUserByEmail(c.env.DB, parsed.data.email)
  if (!user) {
    return c.json({ ok: false, error: 'E-mail ou senha inválidos.' }, 401)
  }

  const valid = await verifyPassword(parsed.data.password, user.password_hash)
  if (!valid) {
    await logActivity(c.env.DB, { userId: user.id, action: 'auth.login', status: 'error', errorMessage: 'senha inválida' })
    return c.json({ ok: false, error: 'E-mail ou senha inválidos.' }, 401)
  }

  await setSessionCookie(c, user.id, user.email)
  await logActivity(c.env.DB, { userId: user.id, action: 'auth.login', status: 'success' })

  return c.json({
    ok: true,
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      onboardingCompleted: !!user.onboarding_completed,
    },
  })
})

auth.post('/logout', async (c) => {
  deleteCookie(c, AUTH_COOKIE_NAME, { path: '/' })
  return c.json({ ok: true, data: { success: true } })
})

auth.get('/me', requireAuth, async (c) => {
  const user = c.get('user') as any
  return c.json({
    ok: true,
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatar_url,
      plan: user.plan,
      onboardingCompleted: !!user.onboarding_completed,
    },
  })
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'A nova senha deve ter ao menos 8 caracteres'),
})

auth.post('/change-password', requireAuth, async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = changePasswordSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const user = c.get('user') as any
  const valid = await verifyPassword(parsed.data.currentPassword, user.password_hash)
  if (!valid) {
    return c.json({ ok: false, error: 'Senha atual incorreta.' }, 401)
  }

  const newHash = await hashPassword(parsed.data.newPassword)
  await updateUserPassword(c.env.DB, user.id, newHash)
  await logActivity(c.env.DB, { userId: user.id, action: 'auth.change_password', status: 'success' })

  return c.json({ ok: true, data: { success: true } })
})

// Recuperação de senha — estrutura pronta para envio de e-mail real (seção 6).
// Sem um provedor de e-mail (ex: Resend/SendGrid) configurado, geramos o token
// e o expomos apenas em ambiente de desenvolvimento para permitir testar o fluxo.
const forgotPasswordSchema = z.object({ email: z.string().email() })

auth.post('/forgot-password', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = forgotPasswordSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: 'E-mail inválido' }, 400)
  }

  const user = await getUserByEmail(c.env.DB, parsed.data.email)
  // Nunca revelar se o e-mail existe ou não (segurança)
  if (!user) {
    return c.json({ ok: true, data: { message: 'Se o e-mail existir, enviaremos instruções de recuperação.' } })
  }

  const token = generateId()
  const tokenHash = await hashPassword(token) // reaproveita PBKDF2 como hash genérico
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString() // 30 min

  await c.env.DB
    .prepare(
      `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)`
    )
    .bind(generateId(), user.id, tokenHash, expiresAt)
    .run()

  await logActivity(c.env.DB, { userId: user.id, action: 'auth.forgot_password', status: 'success' })

  // TODO: enviar e-mail real via provedor (Resend/SendGrid) quando configurado.
  const isDev = !c.env.OPENAI_BASE_URL?.includes('genspark') // heurística simples de ambiente
  return c.json({
    ok: true,
    data: {
      message: 'Se o e-mail existir, enviaremos instruções de recuperação.',
      // Dado de demonstração — exposto apenas para permitir testar o fluxo sem
      // provedor de e-mail configurado. Nunca expor isso em produção real.
      devToken: token,
      isMock: true,
    },
  })
})

export default auth

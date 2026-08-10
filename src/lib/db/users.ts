import type { D1Database } from '@cloudflare/workers-types'
import { generateId } from '../utils/id'
import type { Plan, Theme, Marketplace } from '../../types'

export interface UserRow {
  id: string
  email: string
  password_hash: string
  name: string
  avatar_url: string | null
  plan: Plan
  onboarding_completed: number
  created_at: string
  updated_at: string
}

export async function createUser(
  db: D1Database,
  data: { email: string; passwordHash: string; name: string }
): Promise<UserRow> {
  const id = generateId()
  await db
    .prepare(
      `INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)`
    )
    .bind(id, data.email.toLowerCase().trim(), data.passwordHash, data.name)
    .run()

  await db
    .prepare(`INSERT INTO user_preferences (user_id) VALUES (?)`)
    .bind(id)
    .run()

  const user = await getUserById(db, id)
  if (!user) throw new Error('Falha ao criar usuário')
  return user
}

export async function getUserByEmail(db: D1Database, email: string): Promise<UserRow | null> {
  const row = await db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .bind(email.toLowerCase().trim())
    .first<UserRow>()
  return row ?? null
}

export async function getUserById(db: D1Database, id: string): Promise<UserRow | null> {
  const row = await db.prepare(`SELECT * FROM users WHERE id = ?`).bind(id).first<UserRow>()
  return row ?? null
}

export async function updateUserProfile(
  db: D1Database,
  id: string,
  data: { name?: string; avatarUrl?: string }
): Promise<void> {
  const fields: string[] = []
  const values: unknown[] = []
  if (data.name !== undefined) {
    fields.push('name = ?')
    values.push(data.name)
  }
  if (data.avatarUrl !== undefined) {
    fields.push('avatar_url = ?')
    values.push(data.avatarUrl)
  }
  if (fields.length === 0) return
  fields.push(`updated_at = datetime('now')`)
  await db
    .prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`)
    .bind(...values, id)
    .run()
}

export async function updateUserPassword(db: D1Database, id: string, passwordHash: string): Promise<void> {
  await db
    .prepare(`UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`)
    .bind(passwordHash, id)
    .run()
}

export async function completeOnboarding(
  db: D1Database,
  userId: string,
  data: { marketplaces: Marketplace[]; goals: string[] }
): Promise<void> {
  await db
    .prepare(`UPDATE users SET onboarding_completed = 1, updated_at = datetime('now') WHERE id = ?`)
    .bind(userId)
    .run()
  await db
    .prepare(
      `UPDATE user_preferences SET marketplaces = ?, goals = ?, updated_at = datetime('now') WHERE user_id = ?`
    )
    .bind(JSON.stringify(data.marketplaces), JSON.stringify(data.goals), userId)
    .run()
}

export interface UserPreferencesRow {
  user_id: string
  marketplaces: string
  goals: string
  ai_model: string
  ai_temperature: number
  default_commission_pct: number
  default_packaging_cost: number
  default_tax_pct: number
  theme: Theme
}

export async function getUserPreferences(db: D1Database, userId: string): Promise<UserPreferencesRow | null> {
  const row = await db
    .prepare(`SELECT * FROM user_preferences WHERE user_id = ?`)
    .bind(userId)
    .first<UserPreferencesRow>()
  return row ?? null
}

export async function updateUserPreferences(
  db: D1Database,
  userId: string,
  data: Partial<{
    marketplaces: Marketplace[]
    goals: string[]
    aiModel: string
    aiTemperature: number
    defaultCommissionPct: number
    defaultPackagingCost: number
    defaultTaxPct: number
    theme: Theme
  }>
): Promise<void> {
  const fields: string[] = []
  const values: unknown[] = []

  if (data.marketplaces !== undefined) {
    fields.push('marketplaces = ?')
    values.push(JSON.stringify(data.marketplaces))
  }
  if (data.goals !== undefined) {
    fields.push('goals = ?')
    values.push(JSON.stringify(data.goals))
  }
  if (data.aiModel !== undefined) {
    fields.push('ai_model = ?')
    values.push(data.aiModel)
  }
  if (data.aiTemperature !== undefined) {
    fields.push('ai_temperature = ?')
    values.push(data.aiTemperature)
  }
  if (data.defaultCommissionPct !== undefined) {
    fields.push('default_commission_pct = ?')
    values.push(data.defaultCommissionPct)
  }
  if (data.defaultPackagingCost !== undefined) {
    fields.push('default_packaging_cost = ?')
    values.push(data.defaultPackagingCost)
  }
  if (data.defaultTaxPct !== undefined) {
    fields.push('default_tax_pct = ?')
    values.push(data.defaultTaxPct)
  }
  if (data.theme !== undefined) {
    fields.push('theme = ?')
    values.push(data.theme)
  }
  if (fields.length === 0) return
  fields.push(`updated_at = datetime('now')`)
  await db
    .prepare(`UPDATE user_preferences SET ${fields.join(', ')} WHERE user_id = ?`)
    .bind(...values, userId)
    .run()
}

// -------------------- Sessions --------------------

export async function createSession(
  db: D1Database,
  userId: string,
  tokenHash: string,
  expiresAt: string
): Promise<string> {
  const id = generateId()
  await db
    .prepare(`INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)`)
    .bind(id, userId, tokenHash, expiresAt)
    .run()
  return id
}

export async function deleteSessionByTokenHash(db: D1Database, tokenHash: string): Promise<void> {
  await db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(tokenHash).run()
}

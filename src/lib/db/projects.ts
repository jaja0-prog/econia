import type { D1Database } from '@cloudflare/workers-types'
import { generateId } from '../utils/id'
import type { Marketplace } from '../../types'

export interface ProjectRow {
  id: string
  user_id: string
  name: string
  description: string | null
  marketplace: Marketplace
  status: 'active' | 'archived'
  created_at: string
  updated_at: string
}

export async function createProject(
  db: D1Database,
  userId: string,
  data: { name: string; description?: string; marketplace?: Marketplace }
): Promise<ProjectRow> {
  const id = generateId()
  await db
    .prepare(
      `INSERT INTO projects (id, user_id, name, description, marketplace) VALUES (?, ?, ?, ?, ?)`
    )
    .bind(id, userId, data.name, data.description ?? null, data.marketplace ?? 'universal')
    .run()
  const row = await db.prepare(`SELECT * FROM projects WHERE id = ?`).bind(id).first<ProjectRow>()
  if (!row) throw new Error('Falha ao criar projeto')
  return row
}

export async function listProjects(db: D1Database, userId: string): Promise<ProjectRow[]> {
  const { results } = await db
    .prepare(`SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC`)
    .bind(userId)
    .all<ProjectRow>()
  return results ?? []
}

export async function getProject(db: D1Database, userId: string, id: string): Promise<ProjectRow | null> {
  const row = await db
    .prepare(`SELECT * FROM projects WHERE id = ? AND user_id = ?`)
    .bind(id, userId)
    .first<ProjectRow>()
  return row ?? null
}

export async function updateProject(
  db: D1Database,
  userId: string,
  id: string,
  data: Partial<{ name: string; description: string; status: 'active' | 'archived' }>
): Promise<void> {
  const fields: string[] = []
  const values: unknown[] = []
  if (data.name !== undefined) {
    fields.push('name = ?')
    values.push(data.name)
  }
  if (data.description !== undefined) {
    fields.push('description = ?')
    values.push(data.description)
  }
  if (data.status !== undefined) {
    fields.push('status = ?')
    values.push(data.status)
  }
  if (fields.length === 0) return
  fields.push(`updated_at = datetime('now')`)
  await db
    .prepare(`UPDATE projects SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`)
    .bind(...values, id, userId)
    .run()
}

export async function deleteProject(db: D1Database, userId: string, id: string): Promise<void> {
  await db.prepare(`DELETE FROM projects WHERE id = ? AND user_id = ?`).bind(id, userId).run()
}

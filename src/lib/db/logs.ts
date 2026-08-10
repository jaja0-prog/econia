import type { D1Database } from '@cloudflare/workers-types'
import { generateId } from '../utils/id'

export async function logActivity(
  db: D1Database,
  data: {
    userId: string | null
    action: string
    entityType?: string
    entityId?: string
    endpoint?: string
    status?: 'success' | 'error'
    errorMessage?: string
    metadata?: Record<string, unknown>
  }
): Promise<void> {
  try {
    await db
      .prepare(
        `INSERT INTO activity_logs (id, user_id, action, entity_type, entity_id, endpoint, status, error_message, metadata)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        generateId(),
        data.userId,
        data.action,
        data.entityType ?? null,
        data.entityId ?? null,
        data.endpoint ?? null,
        data.status ?? 'success',
        data.errorMessage ?? null,
        JSON.stringify(data.metadata ?? {})
      )
      .run()
  } catch (e) {
    // Log nunca deve quebrar o fluxo principal da aplicação
    console.error('Falha ao registrar log de atividade', e)
  }
}

export interface ActivityLogRow {
  id: string
  user_id: string | null
  action: string
  entity_type: string | null
  entity_id: string | null
  endpoint: string | null
  status: string
  error_message: string | null
  metadata: string
  created_at: string
}

export async function listRecentActivity(
  db: D1Database,
  userId: string,
  limit = 10
): Promise<ActivityLogRow[]> {
  const { results } = await db
    .prepare(`SELECT * FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`)
    .bind(userId, limit)
    .all<ActivityLogRow>()
  return results ?? []
}

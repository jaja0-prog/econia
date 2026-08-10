import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { createProject, listProjects, getProject, updateProject, deleteProject } from '../lib/db/projects'
import { logActivity } from '../lib/db/logs'

const projects = new Hono<{ Bindings: Env; Variables: Variables }>()
projects.use('*', requireAuth)

const createSchema = z.object({
  name: z.string().min(1, 'Nome do projeto é obrigatório'),
  description: z.string().optional(),
  marketplace: z.enum(['mercadolivre', 'shopee', 'universal']).optional(),
})

projects.get('/', async (c) => {
  const list = await listProjects(c.env.DB, c.get('userId'))
  return c.json({ ok: true, data: list })
})

projects.post('/', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }
  const project = await createProject(c.env.DB, c.get('userId'), parsed.data)
  await logActivity(c.env.DB, { userId: c.get('userId'), action: 'project.create', entityType: 'project', entityId: project.id })
  return c.json({ ok: true, data: project })
})

projects.get('/:id', async (c) => {
  const project = await getProject(c.env.DB, c.get('userId'), c.req.param('id'))
  if (!project) return c.json({ ok: false, error: 'Projeto não encontrado' }, 404)
  return c.json({ ok: true, data: project })
})

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(['active', 'archived']).optional(),
})

projects.put('/:id', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }
  await updateProject(c.env.DB, c.get('userId'), c.req.param('id'), parsed.data)
  const project = await getProject(c.env.DB, c.get('userId'), c.req.param('id'))
  return c.json({ ok: true, data: project })
})

projects.delete('/:id', async (c) => {
  await deleteProject(c.env.DB, c.get('userId'), c.req.param('id'))
  await logActivity(c.env.DB, { userId: c.get('userId'), action: 'project.delete', entityType: 'project', entityId: c.req.param('id') })
  return c.json({ ok: true, data: { success: true } })
})

export default projects

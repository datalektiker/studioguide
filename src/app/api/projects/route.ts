export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { eq, desc } from 'drizzle-orm'
import { v4 as uuidv4 } from 'uuid'
import db, { projects, canvases, device_types, signal_types, guide_sections } from '@/lib/db'
import { getSession } from '@/lib/session'
import { DEFAULT_DEVICE_TYPES, DEFAULT_SIGNAL_TYPES } from '@/lib/defaults'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Ej autentiserad' }, { status: 401 })

  const result = await db
    .select()
    .from(projects)
    .where(eq(projects.workspace_id, session.workspace_id))
    .orderBy(desc(projects.updated_at))

  return NextResponse.json(result)
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Ej autentiserad' }, { status: 401 })

  const body = await request.json()
  const { name, description } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: 'Namn krävs' }, { status: 400 })
  }

  const projectId = uuidv4()
  const canvasId = uuidv4()

  const [project] = await db.insert(projects).values({
    id: projectId,
    workspace_id: session.workspace_id,
    name: name.trim(),
    description: description?.trim() ?? null,
    sharing_enabled: false,
    share_slug: projectId.slice(0, 8),
  }).returning()

  await db.insert(canvases).values({
    id: canvasId,
    project_id: projectId,
    name: 'Diagram 1',
  })

  await db.insert(device_types).values(
    DEFAULT_DEVICE_TYPES.map((dt) => ({ id: dt.id, project_id: projectId, data: dt }))
  )

  await db.insert(signal_types).values(
    DEFAULT_SIGNAL_TYPES.map((st) => ({ id: st.id, project_id: projectId, data: st }))
  )

  return NextResponse.json(project, { status: 201 })
}

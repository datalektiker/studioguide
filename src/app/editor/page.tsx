export const dynamic = 'force-dynamic'

import { eq, desc } from 'drizzle-orm'
import { getSession } from '@/lib/session'
import db, { projects } from '@/lib/db'
import Dashboard from '@/components/editor/Dashboard'

export default async function EditorDashboard() {
  const session = await getSession()
  const result = await db
    .select()
    .from(projects)
    .where(eq(projects.workspace_id, session!.workspace_id))
    .orderBy(desc(projects.updated_at))

  return <Dashboard projects={result} />
}

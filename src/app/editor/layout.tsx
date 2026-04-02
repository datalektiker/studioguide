export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { getSession } from '@/lib/session'
import db, { workspaces } from '@/lib/db'
import EditorShell from '@/components/editor/EditorShell'

export default async function EditorLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/')

  const workspace = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, session.workspace_id))
    .then((r) => r[0])

  if (!workspace) redirect('/setup')

  return (
    <EditorShell workspace={workspace}>
      {children}
    </EditorShell>
  )
}

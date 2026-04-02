'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { LogOut, Settings } from 'lucide-react'
import type { workspaces } from '@/lib/schema'
import type { InferSelectModel } from 'drizzle-orm'

type Workspace = InferSelectModel<typeof workspaces>

interface Props {
  workspace: Workspace
  children: React.ReactNode
}

export default function EditorShell({ workspace, children }: Props) {
  const t = useTranslations('nav')
  const router = useRouter()
  const pathname = usePathname()

  async function handleLogout() {
    await fetch('/api/auth/session', { method: 'DELETE' })
    router.push('/')
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Top header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
        <Link href="/editor" className="text-sm font-semibold text-foreground hover:text-accent transition-colors">
          {workspace.name || 'Studioguide'}
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/editor/settings"
            aria-label={t('settings')}
            className={`rounded-md p-1.5 text-foreground-2 hover:bg-border hover:text-foreground transition-colors ${pathname === '/editor/settings' ? 'bg-border text-foreground' : ''}`}
          >
            <Settings size={16} />
          </Link>
          <button
            onClick={handleLogout}
            aria-label={t('logout')}
            className="rounded-md p-1.5 text-foreground-2 hover:bg-border hover:text-foreground transition-colors"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  )
}

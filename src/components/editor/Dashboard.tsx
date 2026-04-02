'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Plus, FolderOpen } from 'lucide-react'
import type { projects } from '@/lib/schema'
import type { InferSelectModel } from 'drizzle-orm'

type Project = InferSelectModel<typeof projects>

interface Props {
  projects: Project[]
}

export default function Dashboard({ projects: initialProjects }: Props) {
  const t = useTranslations('dashboard')
  const tProject = useTranslations('project')
  const [projects, setProjects] = useState(initialProjects)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      })
      if (res.ok) {
        const project: Project = await res.json()
        setProjects((prev) => [project, ...prev])
        setNewName('')
        setCreating(false)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-auto p-8">
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-foreground">{t('title')}</h1>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 transition-opacity"
          >
            <Plus size={14} />
            {t('newProject')}
          </button>
        </div>

        {creating && (
          <form onSubmit={handleCreate} className="mb-4 flex gap-2">
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={tProject('namePlaceholder')}
              className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder-foreground-3 outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={loading || !newName.trim()}
              className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-foreground disabled:opacity-50 hover:opacity-90 transition-opacity"
            >
              {tProject('create')}
            </button>
            <button
              type="button"
              onClick={() => { setCreating(false); setNewName('') }}
              className="rounded-lg border border-border px-3 py-2 text-sm text-foreground-2 hover:bg-border transition-colors"
            >
              {/* cancel */}×
            </button>
          </form>
        )}

        {projects.length === 0 && !creating ? (
          <div className="flex flex-col items-center justify-center py-24 text-center text-foreground-3">
            <FolderOpen size={40} className="mb-3 opacity-40" />
            <p className="text-sm">{t('noProjects')}</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/editor/${project.id}/canvas`}
                  className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3 hover:border-accent transition-colors group"
                >
                  <span className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">
                    {project.name}
                  </span>
                  <span className="text-xs text-foreground-3">
                    {t('lastUpdated')}: {new Date(project.updated_at).toLocaleDateString('sv-SE')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

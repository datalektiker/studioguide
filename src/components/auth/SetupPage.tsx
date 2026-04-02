'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { startRegistration } from '@simplewebauthn/browser'

export default function SetupPage() {
  const t = useTranslations('setup')
  const router = useRouter()
  const [workspaceName, setWorkspaceName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault()
    if (!workspaceName.trim()) return

    setLoading(true)
    setError(null)
    try {
      const optRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace_name: workspaceName.trim(), phase: 'options' }),
      })
      if (!optRes.ok) {
        const data = await optRes.json()
        throw new Error(data.error ?? 'Kunde inte starta registrering')
      }
      const options = await optRes.json()

      const credential = await startRegistration({ optionsJSON: options })

      const verRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspace_name: workspaceName.trim(),
          phase: 'verify',
          credential,
        }),
      })
      if (!verRes.ok) {
        const data = await verRes.json()
        throw new Error(data.error ?? 'Registrering misslyckades')
      }

      router.push('/editor')
    } catch (err) {
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setError('Registrering avbruten.')
      } else {
        setError(err instanceof Error ? err.message : 'Något gick fel')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm space-y-8 px-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-foreground">Studioguide</h1>
          <p className="mt-2 text-sm text-foreground-2">{t('description')}</p>
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSetup} className="space-y-4">
          <div>
            <label htmlFor="workspace-name" className="block text-sm font-medium text-foreground mb-1">
              {t('workspaceName')}
            </label>
            <input
              id="workspace-name"
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder={t('workspaceNamePlaceholder')}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder-foreground-3 outline-none focus:ring-2 focus:ring-accent"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !workspaceName.trim()}
            className="w-full rounded-lg bg-accent px-4 py-3 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? t('registering') : t('registerPasskey')}
          </button>
        </form>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { startAuthentication } from '@simplewebauthn/browser'
import Link from 'next/link'

export default function LoginPage() {
  const t = useTranslations('login')
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin() {
    setLoading(true)
    setError(null)
    try {
      const optRes = await fetch('/api/auth/login?action=options', { method: 'POST' })
      if (!optRes.ok) {
        const data = await optRes.json()
        throw new Error(data.error ?? 'Kunde inte hämta inloggningsalternativ')
      }
      const options = await optRes.json()

      const credential = await startAuthentication({ optionsJSON: options })

      const verRes = await fetch('/api/auth/login?action=verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credential),
      })
      if (!verRes.ok) {
        const data = await verRes.json()
        throw new Error(data.error ?? 'Verifiering misslyckades')
      }

      router.push('/editor')
    } catch (err) {
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setError('Inloggning avbruten.')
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

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full rounded-lg bg-accent px-4 py-3 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? t('loggingIn') : t('loginWithPasskey')}
        </button>

        <p className="text-center text-xs text-foreground-3">
          {t('noSetup')}{' '}
          <Link href="/setup" className="text-accent hover:underline">
            {t('setupLink')}
          </Link>
        </p>
      </div>
    </div>
  )
}

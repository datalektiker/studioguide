import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import SetupPage from '@/components/auth/SetupPage'

export default async function Setup() {
  const session = await getSession()
  if (session) {
    redirect('/editor')
  }

  return <SetupPage />
}

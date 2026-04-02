import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import LoginPage from '@/components/auth/LoginPage'

export default async function Home() {
  const session = await getSession()
  if (session) {
    redirect('/editor')
  }

  return <LoginPage />
}

export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { SESSION_COOKIE_NAME } from '@/lib/session'

export async function DELETE() {
  const response = NextResponse.json({ success: true })
  response.cookies.delete(SESSION_COOKIE_NAME)
  return response
}

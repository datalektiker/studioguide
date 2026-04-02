import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifySession } from '@/lib/session'

const PUBLIC_PATHS = ['/share', '/api/auth', '/api/share']

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname.startsWith(p))
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (isPublicPath(pathname)) {
    return NextResponse.next()
  }

  if (pathname.startsWith('/setup')) {
    return NextResponse.next()
  }

  if (pathname.startsWith('/editor') || pathname.startsWith('/api/')) {
    const token = request.cookies.get('sg_session')?.value
    if (!token) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    const session = await verifySession(token)
    if (!session) {
      const response = NextResponse.redirect(new URL('/', request.url))
      response.cookies.delete('sg_session')
      return response
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

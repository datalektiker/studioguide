import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import type { SessionPayload } from '@/types/auth'

const SESSION_COOKIE = 'sg_session'
const secret = new TextEncoder().encode(process.env.SESSION_SECRET!)
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days

export async function createSession(workspaceId: string): Promise<string> {
  return new SignJWT({ workspace_id: workspaceId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secret)
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySession(token)
}

export function setSessionCookie(token: string): { name: string; value: string; options: object } {
  return {
    name: SESSION_COOKIE,
    value: token,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: SESSION_TTL_SECONDS,
      path: '/',
    },
  }
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE

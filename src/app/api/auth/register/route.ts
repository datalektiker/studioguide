export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { generateRegistrationOptions, verifyRegistrationResponse } from '@simplewebauthn/server'
import { eq } from 'drizzle-orm'
import { v4 as uuidv4 } from 'uuid'
import db, { workspaces, credentials } from '@/lib/db'
import { createSession, setSessionCookie } from '@/lib/session'

const RP_NAME = 'Studioguide'
const RP_ID = process.env.WEBAUTHN_RP_ID ?? 'localhost'
const ORIGIN = process.env.WEBAUTHN_ORIGIN ?? 'http://localhost:3000'

// In-memory challenge store (fine for single-server; swap for Redis if scaling)
const pendingChallenges = new Map<string, { challenge: string; workspaceName: string; expiresAt: number }>()
const CHALLENGE_KEY = 'register'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { phase, workspace_name, credential } = body

  if (phase === 'options') {
    // Prevent re-setup if workspace already exists
    const existing = await db.select().from(workspaces).limit(1)
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Instansen är redan konfigurerad' }, { status: 400 })
    }

    const options = await generateRegistrationOptions({
      rpName: RP_NAME,
      rpID: RP_ID,
      userName: workspace_name ?? 'admin',
      userDisplayName: workspace_name ?? 'Admin',
      attestationType: 'none',
      authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
    })

    pendingChallenges.set(CHALLENGE_KEY, {
      challenge: options.challenge,
      workspaceName: workspace_name ?? 'Min studio',
      expiresAt: Date.now() + 5 * 60 * 1000,
    })

    return NextResponse.json(options)
  }

  if (phase === 'verify') {
    const pending = pendingChallenges.get(CHALLENGE_KEY)
    if (!pending || Date.now() > pending.expiresAt) {
      return NextResponse.json({ error: 'Challenge har gått ut. Försök igen.' }, { status: 400 })
    }

    let verification
    try {
      verification = await verifyRegistrationResponse({
        response: credential,
        expectedChallenge: pending.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
      })
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Verifiering misslyckades' },
        { status: 400 }
      )
    }

    if (!verification.verified || !verification.registrationInfo) {
      return NextResponse.json({ error: 'Verifiering misslyckades' }, { status: 400 })
    }

    pendingChallenges.delete(CHALLENGE_KEY)

    const workspaceId = uuidv4()
    const { credential: cred } = verification.registrationInfo

    await db.insert(workspaces).values({
      id: workspaceId,
      name: pending.workspaceName,
      theme: 'system',
      locale: 'sv',
    })

    await db.insert(credentials).values({
      credential_id: cred.id,
      workspace_id: workspaceId,
      public_key: Buffer.from(cred.publicKey).toString('base64'),
      counter: cred.counter,
    })

    const token = await createSession(workspaceId)
    const cookieData = setSessionCookie(token)
    const response = NextResponse.json({ success: true })
    response.cookies.set(cookieData.name, cookieData.value, cookieData.options as Parameters<typeof response.cookies.set>[2])
    return response
  }

  return NextResponse.json({ error: 'Ogiltig fas' }, { status: 400 })
}

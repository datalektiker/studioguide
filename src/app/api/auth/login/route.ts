export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server'
import { eq } from 'drizzle-orm'
import db, { credentials, workspaces } from '@/lib/db'
import { createSession, setSessionCookie } from '@/lib/session'

const RP_ID = process.env.WEBAUTHN_RP_ID ?? 'localhost'
const ORIGIN = process.env.WEBAUTHN_ORIGIN ?? 'http://localhost:3000'

// In-memory challenge store
const pendingChallenges = new Map<string, { challenge: string; expiresAt: number }>()
const CHALLENGE_KEY = 'login'

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action') ?? 'options'

  const workspace = await db.select().from(workspaces).limit(1).then((r) => r[0])
  if (!workspace) {
    return NextResponse.json({ error: 'Instansen är inte konfigurerad' }, { status: 404 })
  }

  if (action === 'options') {
    const creds = await db.select().from(credentials).where(eq(credentials.workspace_id, workspace.id))

    const options = await generateAuthenticationOptions({
      rpID: RP_ID,
      userVerification: 'preferred',
      allowCredentials: creds.map((c) => ({ id: c.credential_id })),
    })

    pendingChallenges.set(CHALLENGE_KEY, {
      challenge: options.challenge,
      expiresAt: Date.now() + 5 * 60 * 1000,
    })

    return NextResponse.json(options)
  }

  if (action === 'verify') {
    const body = await request.json()
    const pending = pendingChallenges.get(CHALLENGE_KEY)
    if (!pending || Date.now() > pending.expiresAt) {
      return NextResponse.json({ error: 'Challenge har gått ut. Försök igen.' }, { status: 400 })
    }

    const storedCred = await db
      .select()
      .from(credentials)
      .where(eq(credentials.credential_id, body.id))
      .then((r) => r[0])

    if (!storedCred) {
      return NextResponse.json({ error: 'Okänd passkey' }, { status: 400 })
    }

    let verification
    try {
      verification = await verifyAuthenticationResponse({
        response: body,
        expectedChallenge: pending.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
        credential: {
          id: storedCred.credential_id,
          publicKey: Buffer.from(storedCred.public_key, 'base64'),
          counter: storedCred.counter,
        },
      })
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Verifiering misslyckades' },
        { status: 400 }
      )
    }

    if (!verification.verified) {
      return NextResponse.json({ error: 'Verifiering misslyckades' }, { status: 401 })
    }

    await db
      .update(credentials)
      .set({ counter: verification.authenticationInfo.newCounter })
      .where(eq(credentials.credential_id, storedCred.credential_id))

    pendingChallenges.delete(CHALLENGE_KEY)

    const token = await createSession(workspace.id)
    const cookieData = setSessionCookie(token)
    const response = NextResponse.json({ success: true })
    response.cookies.set(cookieData.name, cookieData.value, cookieData.options as Parameters<typeof response.cookies.set>[2])
    return response
  }

  return NextResponse.json({ error: 'Ogiltig action' }, { status: 400 })
}

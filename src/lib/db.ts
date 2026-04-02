import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

function getDb() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL saknas. Kontrollera din .env.local.')
  return drizzle(neon(url), { schema })
}

let _db: ReturnType<typeof getDb> | null = null

function db() {
  if (!_db) _db = getDb()
  return _db
}

// Re-export schema for convenience
export * from './schema'

// Default export is the db getter - but we need it to work as a direct object too.
// Wrap with a Proxy so `db.select(...)` works without calling `db()`.
export default new Proxy({} as ReturnType<typeof getDb>, {
  get(_target, prop) {
    return (db() as unknown as Record<string | symbol, unknown>)[prop]
  },
})

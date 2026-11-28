import { createHash, randomBytes } from 'node:crypto'
import { get, head, list, put } from '@vercel/blob'
import { ACTIE, ACTIE_ID, WinactieClub, FALLBACK_CLUBS } from './winactie-config'
import { fetchEredivisieData } from './espn'

/**
 * Entries for the giveaway, in the private Vercel Blob store:
 *   winactie/<actie>/entries/<emailhash>.json  one per e-mail address
 *   winactie/<actie>/codes/<code>.json         share code -> entry
 *   winactie/<actie>/refs/<code>/<emailhash>   one marker per friend who joined via that code
 * Separate files instead of counters, so simultaneous entries never overwrite each other.
 */

const ROOT = `winactie/${ACTIE_ID}`

export type Entry = {
  name: string
  email: string
  city: string
  age: number
  club: string
  newsletter: boolean
  code: string
  ref?: string
  createdAt: string
}

export function winactieConfigured(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN
}

/** The current Eredivisie clubs from the standings, or the fixed list. */
export async function winactieClubs(): Promise<WinactieClub[]> {
  try {
    const { standings } = await fetchEredivisieData()
    if (standings.length >= 16) {
      return standings
        .map((s) => ({ slug: s.club.slug, shortName: s.club.shortName, color: s.club.color }))
        .sort((a, b) => a.shortName.localeCompare(b.shortName, 'nl'))
    }
  } catch {}
  return FALLBACK_CLUBS
}

const emailHash = (email: string) => createHash('sha256').update(`${ACTIE_ID}:${email}`).digest('hex').slice(0, 32)

// No 0/O/1/I/L, so a code read aloud or retyped still works
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
function newCode(): string {
  const bytes = randomBytes(8)
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

export const validCode = (code: unknown): code is string => typeof code === 'string' && /^[a-z2-9]{8}$/.test(code)

async function readJson<T>(pathname: string): Promise<T | null> {
  const res = await get(pathname, { access: 'private', useCache: false }).catch(() => null)
  if (!res || res.statusCode !== 200) return null
  return JSON.parse(await new Response(res.stream).text()) as T
}

async function exists(pathname: string): Promise<boolean> {
  try {
    await head(pathname)
    return true
  } catch {
    return false
  }
}

const json = (pathname: string, body: unknown) =>
  put(pathname, JSON.stringify(body), { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' })

/**
 * Saves an entry. An address that already takes part gets its existing share
 * code back, so entering twice is harmless and gives no extra chance.
 */
export async function saveEntry(input: Omit<Entry, 'code' | 'createdAt'>): Promise<{ code: string; existing: boolean }> {
  const hash = emailHash(input.email)
  const path = `${ROOT}/entries/${hash}.json`
  const current = await readJson<Entry>(path)
  if (current) return { code: current.code, existing: true }

  const code = newCode()
  const ref = input.ref && (await exists(`${ROOT}/codes/${input.ref}.json`)) ? input.ref : undefined
  const entry: Entry = { ...input, ref, code, createdAt: new Date().toISOString() }
  try {
    await json(path, entry)
  } catch {
    // Same address sent twice at once: the first one wins
    const first = await readJson<Entry>(path)
    if (first) return { code: first.code, existing: true }
    throw new Error('Opslaan mislukt')
  }
  await json(`${ROOT}/codes/${code}.json`, { hash })
  if (ref) await json(`${ROOT}/refs/${ref}/${hash}.json`, { at: entry.createdAt }).catch(() => {})
  return { code, existing: false }
}

async function listAll(prefix: string): Promise<string[]> {
  const out: string[] = []
  let cursor: string | undefined
  do {
    const page = await list({ prefix, cursor, limit: 1000 })
    out.push(...page.blobs.map((b) => b.pathname))
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  return out
}

export type ExportRow = Entry & { friends: number; chances: number }

/** All entries with their number of chances, for the draw. */
export async function exportEntries(): Promise<ExportRow[]> {
  const [entryPaths, refPaths] = await Promise.all([listAll(`${ROOT}/entries/`), listAll(`${ROOT}/refs/`)])
  const friends = new Map<string, number>()
  for (const p of refPaths) {
    const code = p.slice(`${ROOT}/refs/`.length).split('/')[0]
    friends.set(code, (friends.get(code) ?? 0) + 1)
  }
  const rows: ExportRow[] = []
  for (let i = 0; i < entryPaths.length; i += 20) {
    const batch = await Promise.all(entryPaths.slice(i, i + 20).map((p) => readJson<Entry>(p)))
    for (const e of batch) {
      if (!e) continue
      const f = friends.get(e.code) ?? 0
      rows.push({ ...e, friends: f, chances: 1 + Math.min(f, ACTIE.maxExtraChances) })
    }
  }
  return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

import { get, put } from '@vercel/blob'
import { unstable_cache } from 'next/cache'
import type { Club, Match } from '@/data/types'
import { amsterdamDate } from '@/lib/utils'

/**
 * Match highlights ("samenvatting"). ESPN holds the Eredivisie rights and puts
 * every summary on YouTube; eredivisie.nl publishes it per fixture at
 * /videos/<home>-<away>/ with the match date. That page is reused when the
 * same fixture comes round next season, so found links are kept in the
 * private blob store; a scheduled job (/api/samenvattingen/sync) adds them.
 */

const SOURCE = 'https://eredivisie.nl/videos'
const STORE_PATH = 'video/samenvattingen.json'
export const HIGHLIGHTS_TAG = 'highlights'
// Summaries go online within hours; after this we stop looking
const LOOKUP_WINDOW_MS = 7 * 24 * 3600_000

export type Highlight = { videoId: string; date: string }

// Slugs eredivisie.nl uses where they differ from ours
const SOURCE_SLUGS: Record<string, string> = {
  heerenveen: 'sc-heerenveen',
  cambuur: 'sc-cambuur',
  fortuna: 'fortuna-sittard',
  sparta: 'sparta-rotterdam',
  nec: 'n-e-c-nijmegen',
  excelsior: 'excelsior-rotterdam',
  nac: 'nac-breda',
  heracles: 'heracles-almelo',
  volendam: 'fc-volendam',
  rkc: 'rkc-waalwijk',
}

export function sourceUrl(home: Club, away: Club): string {
  const slug = (c: Club) => SOURCE_SLUGS[c.slug] ?? c.slug
  return `${SOURCE}/${slug(home)}-${slug(away)}/`
}

const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']

/** Video id and match date (YYYY-MM-DD) from an eredivisie.nl video page. */
export function parseSourcePage(html: string): Highlight | null {
  const videoId =
    html.match(/youtu\.be\/([\w-]{11})/)?.[1] ??
    html.match(/youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)([\w-]{11})/)?.[1] ??
    html.match(/yt_image_\d+_([\w-]{11})/)?.[1]
  if (!videoId) return null
  // The first date after the heading is the match date; related videos follow later
  const afterHeading = html.slice(Math.max(0, html.indexOf('<h1')))
  const d = afterHeading.match(new RegExp(`(\\d{1,2})\\s+(${MONTHS.join('|')})\\s+(\\d{4})`, 'i'))
  if (!d) return null
  const month = MONTHS.indexOf(d[2].toLowerCase()) + 1
  return { videoId, date: `${d[3]}-${String(month).padStart(2, '0')}-${d[1].padStart(2, '0')}` }
}

async function lookup(match: Match): Promise<Highlight | null> {
  try {
    const res = await fetch(sourceUrl(match.homeTeam, match.awayTeam), {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; eredivisie.tv)' },
      next: { revalidate: 3600, tags: [HIGHLIGHTS_TAG] },
    })
    if (!res.ok) return null
    const found = parseSourcePage(await res.text())
    // Same fixture, other season: not this match
    return found && found.date === amsterdamDate(match.date) ? found : null
  } catch {
    return null
  }
}

function storeConfigured(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN
}

async function readStore(): Promise<Record<string, Highlight>> {
  if (!storeConfigured()) return {}
  try {
    const res = await get(STORE_PATH, { access: 'private', useCache: false })
    if (!res || res.statusCode !== 200) return {}
    return JSON.parse(await new Response(res.stream).text()) as Record<string, Highlight>
  } catch {
    return {}
  }
}

const cachedStore = unstable_cache(readStore, ['highlights-store'], { revalidate: 3600, tags: [HIGHLIGHTS_TAG] })

function recent(match: Match): boolean {
  return Date.now() - new Date(match.date).getTime() < LOOKUP_WINDOW_MS
}

/** The summary of a finished match: from the store, or looked up while the match is recent. */
export async function highlightFor(match: Match): Promise<Highlight | null> {
  if (match.status !== 'finished') return null
  const store = await cachedStore()
  if (store[match.id]) return store[match.id]
  return recent(match) ? lookup(match) : null
}

/** Stores the summaries of recent finished matches. Returns the match ids it added. */
export async function syncHighlights(matches: Match[]): Promise<string[]> {
  if (!storeConfigured()) return []
  const store = await readStore()
  const todo = matches.filter((m) => m.status === 'finished' && recent(m) && !store[m.id])
  const found = await Promise.all(todo.map(async (m) => [m.id, await lookup(m)] as const))
  const added: string[] = []
  for (const [id, h] of found) {
    if (!h) continue
    store[id] = h
    added.push(id)
  }
  if (added.length > 0) {
    await put(STORE_PATH, JSON.stringify(store), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' })
  }
  return added
}

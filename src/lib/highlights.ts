import { get, put } from '@vercel/blob'
import { unstable_cache } from 'next/cache'
import type { Club, Match } from '@/data/types'

/**
 * Match highlights ("samenvatting") from ESPN NL's YouTube channel. ESPN holds
 * the Eredivisie rights and posts every summary there with a title ending in
 * "Samenvatting <home> - <away>". The channel's RSS feed only lists the latest
 * 15 videos, so found links are kept in the private blob store; a scheduled
 * job (GitHub Actions, /api/samenvattingen/sync) adds new ones.
 */

const CHANNEL_ID = 'UCXnPiEv1DoUCDAqDUXT9shQ' // youtube.com/@ESPNnl
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`
const STORE_PATH = 'video/samenvattingen.json'
export const HIGHLIGHTS_TAG = 'highlights'

// A summary goes online within hours; anything posted later than this is not
// the summary of that match.
const MAX_DELAY_MS = 4 * 24 * 3600_000

export type Highlight = { videoId: string; title: string; published: string }
type FeedEntry = Highlight & { home: string; away: string }

function decode(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

/** "N.E.C." → "nec", "sc Heerenveen" → "heerenveen", "Fortuna Sittard" → "fortuna sittard". */
export function normalizeTeam(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[.'’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(fc|sc|sbv|afc|bv)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function aliases(club: Club): string[] {
  return [...new Set([club.name, club.shortName, club.slug.replace(/-/g, ' ')].map(normalizeTeam).filter((a) => a.length >= 2))]
}

export function sameTeam(side: string, club: Club): boolean {
  const s = normalizeTeam(side)
  if (!s) return false
  return aliases(club).some((a) => a === s || (s.length >= 3 && a.startsWith(`${s} `)) || (a.length >= 3 && s.startsWith(`${a} `)) || s === a.replace(/ /g, ''))
}

/** The two clubs from a summary title, or null when it is not a match summary. */
export function parseSummaryTitle(title: string): { home: string; away: string } | null {
  const m = title.match(/samenvatting[:\s]+(.+?)\s+[-–]\s+(.+?)(?:\s*[|(#]|$)/i)
  if (!m) return null
  return { home: m[1].trim(), away: m[2].trim() }
}

export function parseFeed(xml: string): FeedEntry[] {
  const out: FeedEntry[] = []
  for (const block of xml.split('<entry>').slice(1)) {
    const videoId = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]
    const title = block.match(/<title>([^<]*)<\/title>/)?.[1]
    const published = block.match(/<published>([^<]+)<\/published>/)?.[1]
    if (!videoId || !title || !published) continue
    const clean = decode(title)
    const teams = parseSummaryTitle(clean)
    if (teams) out.push({ videoId, title: clean, published, ...teams })
  }
  return out
}

/** The finished match a summary belongs to: same clubs in the same order, played shortly before it went online. */
export function matchFor(entry: FeedEntry, matches: Match[]): Match | null {
  const posted = new Date(entry.published).getTime()
  return (
    matches.find((m) => {
      const kickoff = new Date(m.date).getTime()
      return (
        posted >= kickoff &&
        posted - kickoff <= MAX_DELAY_MS &&
        sameTeam(entry.home, m.homeTeam) &&
        sameTeam(entry.away, m.awayTeam)
      )
    }) ?? null
  )
}

async function fetchFeed(revalidate: number | false): Promise<FeedEntry[]> {
  try {
    const res = await fetch(FEED_URL, revalidate === false ? { cache: 'no-store' } : { next: { revalidate, tags: [HIGHLIGHTS_TAG] } })
    if (!res.ok) return []
    return parseFeed(await res.text())
  } catch {
    return []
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

/** The summary of a finished match, from the store or, for the newest matches, straight from the feed. */
export async function highlightFor(match: Match): Promise<Highlight | null> {
  if (match.status !== 'finished') return null
  const store = await cachedStore()
  if (store[match.id]) return store[match.id]
  // Only recent matches can still be in the feed
  if (Date.now() - new Date(match.date).getTime() > MAX_DELAY_MS) return null
  const entry = (await fetchFeed(1800)).find((e) => matchFor(e, [match]))
  return entry ? { videoId: entry.videoId, title: entry.title, published: entry.published } : null
}

/** Adds new summaries from the feed to the store. Returns the match ids it added. */
export async function syncHighlights(matches: Match[]): Promise<string[]> {
  if (!storeConfigured()) return []
  const finished = matches.filter((m) => m.status === 'finished')
  const [entries, store] = await Promise.all([fetchFeed(false), readStore()])
  const added: string[] = []
  for (const entry of entries) {
    const match = matchFor(entry, finished)
    if (!match || store[match.id]) continue
    store[match.id] = { videoId: entry.videoId, title: entry.title, published: entry.published }
    added.push(match.id)
  }
  if (added.length > 0) {
    await put(STORE_PATH, JSON.stringify(store), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' })
  }
  return added
}

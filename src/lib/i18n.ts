import type { Metadata } from 'next'
import { SITE_URL } from './structured-data'

/**
 * The English edition covers the data pages (matches, clubs, players, tables,
 * results). Each maps one-to-one to a Dutch page, which drives hreflang, the
 * language switch and the "View in English" hint. Dutch-only content (guides,
 * channel and provider pages, prices, widget) has no English twin.
 */
type Pair = [RegExp, (m: RegExpMatchArray) => string, RegExp, (m: RegExpMatchArray) => string]
const fixed = (nl: string, en: string): Pair => [new RegExp(`^${nl.replace(/\//g, '\\/')}\\/?$`), () => en, new RegExp(`^${en.replace(/\//g, '\\/')}\\/?$`), () => nl]
const param = (nl: string, en: string, seg = '[^/]+'): Pair => [
  new RegExp(`^${nl.replace(/\//g, '\\/')}\\/(${seg})\\/?$`),
  (m) => `${en}/${m[1]}`,
  new RegExp(`^${en.replace(/\//g, '\\/')}\\/(${seg})\\/?$`),
  (m) => `${nl}/${m[1]}`,
]

const PAIRS: Pair[] = [
  fixed('/', '/en'),
  fixed('/eredivisie-op-tv-vandaag', '/en/today'),
  fixed('/eredivisie-op-tv-morgen', '/en/tomorrow'),
  fixed('/eredivisie-dit-weekend', '/en/this-weekend'),
  fixed('/programma', '/en/fixtures'),
  fixed('/uitslagen', '/en/results'),
  fixed('/stand', '/en/table'),
  fixed('/stand/thuis', '/en/table/home'),
  fixed('/stand/uit', '/en/table/away'),
  fixed('/stand/vorm', '/en/table/form'),
  fixed('/topscorers', '/en/top-scorers'),
  fixed('/statistieken', '/en/stats'),
  fixed('/clubs', '/en/clubs'),
  param('/club', '/en/club'),
  param('/wedstrijd', '/en/match'),
  param('/speler', '/en/player'),
  param('/speelronde', '/en/matchday', '\\d+'),
  param('/duel', '/en/head-to-head'),
]

export function enPathFor(nlPath: string): string | null {
  for (const [nl, toEn] of PAIRS) {
    const m = nlPath.match(nl)
    if (m) return toEn(m)
  }
  return null
}

export function nlPathFor(enPath: string): string | null {
  for (const [, , en, toNl] of PAIRS) {
    const m = enPath.match(en)
    if (m) return toNl(m)
  }
  return null
}

/** hreflang block for a page that exists in both languages. Dutch is the default. */
export function languageAlternates(nlPath: string, enPath: string): NonNullable<Metadata['alternates']>['languages'] {
  const nl = `${SITE_URL}${nlPath === '/' ? '' : nlPath}`
  return { nl, en: `${SITE_URL}${enPath}`, 'x-default': nl }
}

const TZ = 'Europe/Amsterdam'

/** "Saturday 22 November" in Amsterdam time */
export function formatEnglishDate(dateStr: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(dateStr))
}

/** "20:00" in Amsterdam time */
export function formatAmsTime(dateStr: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
}

export const EN_NAV = [
  { label: 'Home', href: '/en' },
  { label: 'On TV today', href: '/en/today' },
  { label: 'Fixtures', href: '/en/fixtures' },
  { label: 'Results', href: '/en/results' },
  { label: 'Table', href: '/en/table' },
  { label: 'Top scorers', href: '/en/top-scorers' },
  { label: 'Stats', href: '/en/stats' },
  { label: 'Clubs', href: '/en/clubs' },
]

/** "1st", "2nd", "3rd", "11th" */
export function ordinal(n: number): string {
  const s = n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')
  return `${n}${s}`
}

/** "1 goal", "2 goals" */
export function plural(n: number, word: string, many = `${word}s`): string {
  return `${n} ${n === 1 ? word : many}`
}

/**
 * Metadata for an English page and its Dutch twin. Pages with their own
 * opengraph-image file pass ownImage: an explicit image here would override it.
 */
export function enMetadata({ title, description, enPath, nlPath, ownImage = false }: { title: string; description: string; enPath: string; nlPath: string; ownImage?: boolean }): Metadata {
  const url = `${SITE_URL}${enPath}`
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(nlPath, enPath) },
    openGraph: { title, description, url, type: 'website', locale: 'en_GB', alternateLocale: ['nl_NL'], siteName: 'Eredivisie.tv', ...(ownImage ? {} : { images: [{ url: '/en/opengraph-image', width: 1200, height: 630, alt: 'Eredivisie.tv in English' }] }) },
    twitter: { card: 'summary_large_image', title, description },
  }
}

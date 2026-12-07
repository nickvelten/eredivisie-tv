'use client'

import Image from 'next/image'
import { Club } from '@/data/types'
import { track } from '@/lib/analytics'
import { useFavoriteClub } from '@/lib/favorite-club'

/**
 * Promo for the giveaway on its own site, seizoenkaartwinnen.nl. On a club
 * page it links to that club's own page there, with the real crest.
 */
export const WINACTIE_URL = 'https://seizoenkaartwinnen.nl'
/** Off until seizoenkaartwinnen.nl is live (Nick, 28 nov 2026). Set to true to show the banners again. */
export const WINACTIE_LIVE = true
const ACTIE_END = Date.parse('2027-06-30T23:59:59+02:00')
const actieLoopt = () => Date.now() <= ACTIE_END

/** ESPN team id -> club page slug on seizoenkaartwinnen.nl (its slugs differ from ours for a few clubs). */
const SKW_SLUG: Record<string, string> = {
  '2726': 'ado-den-haag', '139': 'ajax', '140': 'az', '3736': 'cambuur', '2566': 'excelsior', '142': 'feyenoord',
  '143': 'fortuna', '3706': 'go-ahead-eagles', '145': 'fc-groningen', '146': 'heerenveen', '147': 'nec', '2565': 'pec-zwolle',
  '148': 'psv', '151': 'sparta', '3735': 'telstar', '152': 'fc-twente', '153': 'fc-utrecht', '156': 'willem-ii',
}
/** Card colours per ESPN id: [main, stripe], the same as the cards on seizoenkaartwinnen.nl. */
const PASS: Record<string, [string, string]> = {
  '2726': ['#00843d', '#ffd200'], '139': ['#d6001c', '#ffffff'], '140': ['#db0021', '#ffffff'], '3736': ['#ffd200', '#0047ab'],
  '2566': ['#d6001c', '#111111'], '142': ['#d6001c', '#ffffff'], '143': ['#fcd116', '#00843d'], '3706': ['#d6001c', '#fcd116'],
  '145': ['#00a651', '#ffffff'], '146': ['#005ca9', '#ffffff'], '147': ['#d6001c', '#00a651'], '2565': ['#0055a4', '#ffffff'],
  '148': ['#d6001c', '#ffffff'], '151': ['#d6001c', '#ffffff'], '3735': ['#003da5', '#ffffff'], '152': ['#e2001a', '#ffffff'],
  '153': ['#e30613', '#ffffff'], '156': ['#d6001c', '#003b8e'],
}
/** Fanned cards when no club is known: three different colours. */
const SHOWCASE = [
  { id: '146', name: 'Heerenveen' },
  { id: '143', name: 'Fortuna' },
  { id: '139', name: 'Ajax' },
]
const crest = (id: string) => `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`

function shade(hex: string, t: number): string {
  const h = hex.replace('#', '')
  return `rgb(${[0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t))).join(',')})`
}
function ink(hex: string): string {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? '#0f241b' : '#ffffff'
}

// Fixed bar widths, so server and client render the same barcode
const BARS = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3]

/** A plastic season card in club colours, like the prize on seizoenkaartwinnen.nl. Sized by its parent's width. */
function Pass({ id, name, logo }: { id: string; name: string; logo?: string }) {
  const [main, stripe] = PASS[id] ?? ['#1b2e24', '#ff5420']
  const fg = ink(main)
  return (
    <span
      className="relative block aspect-[1.586] w-full overflow-hidden rounded-[9%/14%] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/25 [container-type:inline-size]"
      style={{ background: `radial-gradient(120% 140% at 85% 0%, ${main} 0%, ${shade(main, 0.25)} 45%, ${shade(main, 0.62)} 100%)`, color: fg }}
    >
      <Image src={logo || crest(id)} alt="" width={160} height={160} className="pointer-events-none absolute -right-[10%] top-1/2 w-[58%] -translate-y-1/2 opacity-[0.14] mix-blend-luminosity" />
      <span className="absolute inset-y-0 left-[7%] w-[5%] opacity-90" style={{ background: stripe }} />
      {/* Foil sheen that sweeps across on hover */}
      <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.45)_50%,transparent_65%)] transition-transform duration-700 ease-out group-hover:translate-x-full" />
      <span className="absolute inset-0 flex flex-col justify-between p-[6%] pl-[17%]">
        <span className="flex items-start justify-between gap-[4%]">
          <span className="leading-none">
            <span className="block text-[5.2cqw] font-extrabold uppercase tracking-[0.2em] opacity-75">Seizoenkaart</span>
            <span className="mt-[1.5cqw] block font-display text-[13cqw] leading-[0.85]">2027/28</span>
          </span>
          <span className="grid aspect-square w-[22%] shrink-0 place-items-center rounded-full bg-white shadow-md">
            <Image src={logo || crest(id)} alt="" width={64} height={64} className="h-[72%] w-[72%] object-contain" />
          </span>
        </span>
        <span className="flex items-end justify-between gap-[4%]">
          <span className="min-w-0 overflow-hidden">
            <span className="block truncate font-display text-[13cqw] uppercase leading-[0.85]">{name}</span>
            <span className="mt-[1.5cqw] block whitespace-nowrap text-[4cqw] font-bold uppercase tracking-[0.08em] opacity-80">Alle thuiswedstrijden</span>
          </span>
          <span className="flex h-[10cqw] w-[22%] shrink-0 items-stretch gap-[0.4cqw] rounded-[1.5cqw] bg-white p-[1.5cqw]" aria-hidden="true">
            {BARS.map((w, i) => (
              <span key={i} style={{ flex: `${w} 0 0`, background: i % 2 ? 'transparent' : '#0f241b' }} />
            ))}
          </span>
        </span>
      </span>
    </span>
  )
}

export function WinactieBanner({
  club: clubProp,
  place,
  compact = false,
  slim = false,
}: {
  club?: Pick<Club, 'id' | 'shortName' | 'logo'>
  place: string
  compact?: boolean
  /** One low row with a small card, for match, duel and topper pages. */
  slim?: boolean
}) {
  // Without a club of its own (home, sidebar) the banner shows the visitor's favourite club
  const { favorite } = useFavoriteClub()
  const club = clubProp ?? (favorite && SKW_SLUG[favorite.id] ? favorite : undefined)
  if (!WINACTIE_LIVE || !actieLoopt()) return null
  const params = new URLSearchParams({ utm_source: 'eredivisie.tv', utm_medium: 'banner', utm_campaign: place })
  const path = club && SKW_SLUG[club.id] ? `/${SKW_SLUG[club.id]}` : '/'
  const glow = club ? (PASS[club.id]?.[0] ?? '#ff5420') : '#ff5420'
  const href = `${WINACTIE_URL}${path}?${params}`
  const onClick = () => track('winactie_banner', { place, club: club?.shortName })
  if (slim) {
    const pass = club ? { id: club.id, name: club.shortName } : SHOWCASE[0]
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener"
        onClick={onClick}
        className="group relative isolate flex items-center gap-4 overflow-hidden rounded-2xl bg-[#0d1410] p-4 text-white shadow-md ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-lg sm:gap-5 sm:px-5"
      >
        <span aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: `radial-gradient(60% 120% at 0% 50%, ${glow}55, transparent 70%)` }} />
        <span aria-hidden="true" className="block w-24 shrink-0 -rotate-6 transition-transform duration-500 group-hover:-rotate-2 sm:w-28">
          <Pass id={pass.id} name={pass.name} logo={club?.logo} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold text-[#ff7a4d]">Gratis winactie</span>
          <span className="mt-0.5 block font-display text-2xl uppercase leading-[0.9] tracking-tight sm:text-3xl">
            Win een seizoenkaart <span className="text-[#ff7a4d]">{club ? `van ${club.shortName}` : 'van je club'}</span>
          </span>
          <span className="mt-1.5 block text-sm font-extrabold text-white underline decoration-[#ff5420] decoration-2 underline-offset-4 group-hover:text-[#ff7a4d]">
            Doe gratis mee
          </span>
        </span>
      </a>
    )
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onClick={onClick}
      className={`group relative isolate flex overflow-hidden rounded-2xl bg-[#0d1410] text-white shadow-lg ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-xl ${
        compact ? 'flex-col gap-4 p-5' : 'flex-col-reverse gap-5 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6'
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ background: `radial-gradient(70% 90% at 85% 50%, ${glow}55, transparent 70%), radial-gradient(50% 60% at 0% 100%, #ff542033, transparent 70%)` }}
      />
      <span className="relative min-w-0 flex-1">
        <span className="block text-sm font-bold text-[#ff7a4d]">Gratis winactie</span>
        <span className={`mt-1 block font-display uppercase leading-[0.9] tracking-tight ${compact ? 'text-3xl' : 'text-4xl sm:text-5xl'}`}>
          Win een seizoenkaart <span className="text-[#ff7a4d]">{club ? `van ${club.shortName}` : 'van je club'}</span>
        </span>
        <span className="mt-2 block text-sm text-white/70">Seizoen 2027/28, t.w.v. max €750. Meedoen kan tot en met 30 juni 2027.</span>
        <span className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#0d1410] transition group-hover:bg-[#ff5420] group-hover:text-white">
          Doe gratis mee <span className="transition-transform group-hover:translate-x-1">→</span>
        </span>
      </span>
      {club ? (
        <span
          aria-hidden="true"
          className={`relative mx-auto block shrink-0 -rotate-6 transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-[1.03] ${compact ? 'w-[78%]' : 'w-[78%] max-w-72 sm:w-64'}`}
        >
          <Pass id={club.id} name={club.shortName} logo={club.logo} />
        </span>
      ) : (
        <span aria-hidden="true" className={`relative mx-auto block shrink-0 ${compact ? 'h-36 w-[70%]' : 'h-40 w-[70%] max-w-64 sm:h-44 sm:w-60'}`}>
          {SHOWCASE.map((c, i) => (
            <span
              key={c.id}
              className="absolute left-1/2 top-1/2 block w-full transition-transform duration-500"
              style={{ transform: `translate(-50%, -50%) translateX(${(i - 1) * 14}%) rotate(${(i - 1) * 9 - 3}deg)`, zIndex: i }}
            >
              <Pass id={c.id} name={c.name} />
            </span>
          ))}
        </span>
      )}
    </a>
  )
}

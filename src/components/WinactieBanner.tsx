'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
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
const crest = (id: string) => `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`

export function WinactieBanner({
  club: clubProp,
  place: placeProp,
  compact = false,
}: {
  club?: Pick<Club, 'id' | 'shortName' | 'logo'>
  place: string
  compact?: boolean
  /** Kept for callers; every variant is now the same low strip. */
  slim?: boolean
}) {
  // Without a club of its own (home, sidebar) the banner shows the visitor's favourite club
  const { favorite } = useFavoriteClub()
  // The shared top strip reports the section it is on (top-wedstrijd, top-stand, ...)
  const section = usePathname()?.split('/')[1] || 'home'
  const place = placeProp === 'top' ? `top-${section}` : placeProp
  const club = clubProp ?? (favorite && SKW_SLUG[favorite.id] ? favorite : undefined)
  if (!WINACTIE_LIVE || !actieLoopt()) return null
  const params = new URLSearchParams({ utm_source: 'eredivisie.tv', utm_medium: 'banner', utm_campaign: place })
  const path = club && SKW_SLUG[club.id] ? `/${SKW_SLUG[club.id]}` : '/'
  const color = club ? (PASS[club.id]?.[0] ?? '#ff5420') : '#ff5420'
  const href = `${WINACTIE_URL}${path}?${params}`
  const onClick = () => track('winactie_banner', { place, club: club?.shortName })
  // One low strip everywhere (Nick, 12 dec 2026: "echt een stuk minder hoog"). compact = narrow sidebar.
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onClick={onClick}
      className="group flex min-h-11 items-center gap-3 overflow-hidden rounded-xl bg-[#0d1410] py-2 pl-2 pr-3 text-white ring-1 ring-white/10 transition hover:ring-[#ff5420]/70"
    >
      <span aria-hidden="true" className="w-1 self-stretch rounded-full" style={{ background: color }} />
      {club && (
        <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white">
          <Image src={club.logo || crest(club.id)} alt="" width={40} height={40} className="h-5 w-5 object-contain" />
        </span>
      )}
      <span className={`min-w-0 flex-1 text-sm font-bold leading-tight`}>
        Win een seizoenkaart <span className="text-[#ff7a4d]">{club ? `van ${club.shortName}` : 'van je club'}</span>
      </span>
      <span className="shrink-0 text-sm font-extrabold underline decoration-[#ff5420] decoration-2 underline-offset-4 group-hover:text-[#ff7a4d]">
        {compact ? 'Doe mee' : <><span className="sm:hidden">Doe mee</span><span className="hidden sm:inline">Doe gratis mee</span></>}
      </span>
    </a>
  )
}

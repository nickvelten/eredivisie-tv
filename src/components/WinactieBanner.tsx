'use client'

import Image from 'next/image'
import { Club } from '@/data/types'
import { track } from '@/lib/analytics'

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
const SHOWCASE = ['139', '148', '142', '152']
const crest = (id: string) => `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`

export function WinactieBanner({ club, place, compact = false }: { club?: Pick<Club, 'id' | 'shortName' | 'logo'>; place: string; compact?: boolean }) {
  if (!WINACTIE_LIVE || !actieLoopt()) return null
  const params = new URLSearchParams({ utm_source: 'eredivisie.tv', utm_medium: 'banner', utm_campaign: place })
  const path = club && SKW_SLUG[club.id] ? `/${SKW_SLUG[club.id]}` : '/'
  return (
    <a
      href={`${WINACTIE_URL}${path}?${params}`}
      target="_blank"
      rel="noopener"
      onClick={() => track('winactie_banner', { place, club: club?.shortName })}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-[#f3eee3] text-[#0f241b] shadow-sm ring-1 ring-black/10 transition hover:-translate-y-0.5 hover:shadow-lg ${
        compact ? 'p-4' : 'p-4 sm:p-5'
      }`}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2 bg-[#ff5420]" />
      <span className="relative flex shrink-0 -space-x-3 pl-1">
        {(club ? [club.id] : SHOWCASE.slice(0, compact ? 3 : 4)).map((id, i) => (
          <span
            key={id}
            className={`${i >= 2 ? 'hidden sm:flex' : 'flex'} items-center justify-center rounded-full bg-white shadow ring-2 ring-[#f3eee3]`}
            style={{ width: club ? (compact ? 48 : 56) : compact ? 36 : 42, height: club ? (compact ? 48 : 56) : compact ? 36 : 42 }}
          >
            <Image src={club?.logo || crest(id)} alt="" width={40} height={40} className="h-[72%] w-[72%] object-contain" />
          </span>
        ))}
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f241b]/60">Winactie · gratis meedoen</span>
        <span className={`block font-extrabold leading-tight ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
          Win een seizoenkaart {club ? `van ${club.shortName}` : 'van je club'}
        </span>
        <span className="mt-0.5 block text-xs text-[#0f241b]/70">Seizoen 2027/2028, t.w.v. max €750. Tot en met 30 juni 2027.</span>
      </span>
      <span className="relative hidden shrink-0 rounded-xl bg-[#ff5420] px-4 py-2.5 text-sm font-extrabold text-white sm:block">Doe mee →</span>
    </a>
  )
}

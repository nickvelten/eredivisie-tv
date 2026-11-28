'use client'

import { Club } from '@/data/types'
import { track } from '@/lib/analytics'
import { KitShirt } from './KitShirt'

/**
 * Promo for the giveaway on its own site. Until seizoenkaartwinnen.nl
 * resolves, links go to the Vercel URL of that project.
 */
export const WINACTIE_URL = 'https://seizoenkaartwinnen.vercel.app'
/** Off until seizoenkaartwinnen.nl is live (Nick, 28 nov 2026). Set to true to show the banners again. */
export const WINACTIE_LIVE = false
const ACTIE_END = Date.parse('2027-01-31T23:59:59+01:00')
const actieLoopt = () => Date.now() <= ACTIE_END
const SHOWCASE = ['ajax', 'psv', 'feyenoord', 'fc-twente']

export function WinactieBanner({ club, place, compact = false }: { club?: Pick<Club, 'slug' | 'shortName' | 'color'>; place: string; compact?: boolean }) {
  if (!WINACTIE_LIVE || !actieLoopt()) return null
  const params = new URLSearchParams({ utm_source: 'eredivisie.tv', utm_medium: 'banner', utm_campaign: place })
  if (club) params.set('club', club.slug)
  return (
    <a
      href={`${WINACTIE_URL}/?${params}`}
      onClick={() => track('winactie_banner', { place, club: club?.shortName })}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-[#f3eee3] text-[#0f241b] shadow-sm ring-1 ring-black/10 transition hover:-translate-y-0.5 hover:shadow-lg ${
        compact ? 'p-4' : 'p-4 sm:p-5'
      }`}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2 bg-[#ff5420]" />
      <span className="relative flex shrink-0 -space-x-3 pl-1">
        {club ? (
          <KitShirt club={club} size={compact ? 44 : 52} />
        ) : (
          SHOWCASE.slice(0, compact ? 3 : 4).map((slug, i) => (
            <span key={slug} className={i >= 2 ? 'hidden sm:block' : 'block'}>
              <KitShirt club={{ slug, shortName: slug }} size={compact ? 34 : 40} />
            </span>
          ))
        )}
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f241b]/60">Winactie · gratis meedoen</span>
        <span className={`block font-extrabold leading-tight ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
          Win een seizoenkaart {club ? `van ${club.shortName}` : 'van je club'}
        </span>
        <span className="mt-0.5 block text-xs text-[#0f241b]/70">Seizoen 2027/2028, t.w.v. max €750. Tot en met 31 januari 2027.</span>
      </span>
      <span className="relative hidden shrink-0 rounded-xl bg-[#ff5420] px-4 py-2.5 text-sm font-extrabold text-white sm:block">Doe mee →</span>
    </a>
  )
}

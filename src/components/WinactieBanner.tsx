'use client'

import { Club } from '@/data/types'
import { track } from '@/lib/analytics'
import { ACTIE, actieOpen } from '@/lib/winactie-config'
import { KitShirt } from './KitShirt'

const SHOWCASE = ['ajax', 'psv', 'feyenoord', 'fc-twente', 'az', 'fc-utrecht']

/**
 * Promo for the giveaway on seizoenkaartwinnen.nl (served from /winactie).
 * `club` makes it personal on a club page; `place` ends up in analytics.
 */
export function WinactieBanner({ club, place, compact = false }: { club?: Pick<Club, 'slug' | 'shortName' | 'color'>; place: string; compact?: boolean }) {
  if (!actieOpen()) return null
  const href = club ? `/winactie?club=${club.slug}` : '/winactie'
  return (
    <a
      href={href}
      onClick={() => track('winactie_banner', { place, club: club?.shortName })}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-[#0b1020] text-white shadow-sm ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-lg ${
        compact ? 'p-4' : 'p-4 sm:p-5'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background: `radial-gradient(80% 120% at 100% 100%, ${club?.color ? `#${club.color.replace('#', '')}` : '#e01e36'}66 0%, transparent 70%)`,
        }}
      />
      <span className="relative flex shrink-0 -space-x-3 [&_.kit-shirt]:stroke-white/60">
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
        <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">Winactie · gratis meedoen</span>
        <span className={`block font-display uppercase leading-[0.95] ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
          Win een seizoenkaart {club ? `van ${club.shortName}` : 'van je club'}
        </span>
        <span className="mt-1 block text-xs text-white/70">
          Seizoen {ACTIE.season}, t.w.v. max €{ACTIE.maxValue}. Tot en met {ACTIE.endLabel}.
        </span>
      </span>
      <span className="relative hidden shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#0b1020] transition group-hover:bg-white/90 sm:block">
        Doe mee →
      </span>
    </a>
  )
}

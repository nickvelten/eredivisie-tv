import Image from 'next/image'
import Link from 'next/link'
import { Club, Match, StandingEntry } from '@/data/types'
import { formatShortDate } from '@/lib/utils'

/** Opponent strength by table position: top 4 hard, 5-12 middle, 13-18 easier (like FotMob's fixture difficulty). */
function level(position: number | undefined, clubs: number): 'hard' | 'mid' | 'easy' {
  if (!position) return 'mid'
  if (position <= 4) return 'hard'
  if (position <= Math.round(clubs * 0.66)) return 'mid'
  return 'easy'
}

const LEVEL = {
  hard: { label: 'Zwaar', className: 'bg-red-500/12 text-red-700 ring-red-500/25 dark:text-red-300' },
  mid: { label: 'Gemiddeld', className: 'bg-amber-500/12 text-amber-800 ring-amber-500/25 dark:text-amber-300' },
  easy: { label: 'Gunstig', className: 'bg-emerald-500/12 text-emerald-800 ring-emerald-500/25 dark:text-emerald-300' },
}

/** The next five opponents of a club, coloured by how strong they are in the table. */
export function FixtureDifficulty({ club, upcoming, standings }: { club: Club; upcoming: Match[]; standings: StandingEntry[] }) {
  const next = upcoming.slice(0, 5)
  if (next.length < 2) return null
  const pos = new Map(standings.map((s) => [s.club.id, s.position]))
  return (
    <section aria-labelledby="komende-tegenstanders" className="w-full pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="komende-tegenstanders" className="text-2xl font-extrabold text-foreground">Komende tegenstanders</h2>
        <span className="hidden text-xs text-muted sm:inline">Kleur naar plek in de stand</span>
      </div>
      <ol className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
        {next.map((m) => {
          const home = m.homeTeam.id === club.id
          const opp = home ? m.awayTeam : m.homeTeam
          const p = pos.get(opp.id)
          const l = LEVEL[level(p, standings.length || 18)]
          return (
            <li key={m.id}>
              <Link
                href={`/wedstrijd/${m.slug}`}
                title={`${home ? 'Thuis' : 'Uit'} tegen ${opp.name}${p ? ` (${p}e)` : ''}: ${l.label.toLowerCase()}`}
                className={`flex h-full flex-col items-center gap-1 rounded-lg px-1 py-2 text-center ring-1 transition-transform hover:-translate-y-0.5 ${l.className}`}
              >
                <Image src={opp.logo} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                <span className="w-full truncate text-xs font-bold">{opp.shortName}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                  {home ? 'Thuis' : 'Uit'}{p ? ` · ${p}e` : ''}
                </span>
                <span className="text-[10px] opacity-70">{formatShortDate(m.date)}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

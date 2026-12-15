'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLiveUpdates } from '@/lib/live-scores'

export type LiveRow = { id: string; slug: string; name: string; logo: string; position: number; points: number; gf: number; ga: number; played: number }
export type LiveFixture = { id: string; homeId: string; awayId: string; status: string; score?: { home: number; away: number } }

/**
 * The table as it would be if the matches in play ended now (FotMob and
 * Sofascore have this). Only shown while a match is live; the official
 * table below stays as it is.
 */
export function LiveStandings({ rows, fixtures }: { rows: LiveRow[]; fixtures: LiveFixture[] }) {
  const updates = useLiveUpdates()
  const live = fixtures
    .map((f) => {
      const u = updates[f.id]
      return u ? { ...f, status: u.status, score: u.score ?? f.score } : f
    })
    .filter((f) => f.status === 'live' && f.score)
  if (live.length === 0) return null

  const table = new Map(rows.map((r) => [r.id, { ...r }]))
  const playing = new Map<string, string>()
  for (const f of live) {
    const h = table.get(f.homeId)
    const a = table.get(f.awayId)
    if (!h || !a) continue
    const { home, away } = f.score!
    h.played++; a.played++
    h.gf += home; h.ga += away; a.gf += away; a.ga += home
    h.points += home > away ? 3 : home === away ? 1 : 0
    a.points += away > home ? 3 : home === away ? 1 : 0
    playing.set(h.id, `${home}-${away}`)
    playing.set(a.id, `${away}-${home}`)
  }
  const sorted = [...table.values()].sort((x, y) => y.points - x.points || y.gf - y.ga - (x.gf - x.ga) || y.gf - x.gf || x.name.localeCompare(y.name))

  return (
    <section aria-labelledby="live-stand" className="w-full pt-8">
      <div className="mb-3 flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
        </span>
        <h2 id="live-stand" className="text-2xl font-extrabold text-foreground">Live-stand</h2>
        <span className="text-xs text-muted">als de huidige tussenstanden eindstanden worden</span>
      </div>
      <ol className="overflow-hidden rounded-xl bg-card text-sm shadow-sm ring-1 ring-accent/40">
        {sorted.map((r, i) => {
          const delta = r.position - (i + 1)
          const score = playing.get(r.id)
          return (
            <li key={r.id} className={`flex items-center gap-3 border-t border-border px-4 py-2 first:border-t-0 ${score ? 'bg-accent-light' : ''}`}>
              <span className="w-5 font-bold tabular-nums text-muted">{i + 1}</span>
              <span className={`w-6 text-xs font-bold tabular-nums ${delta > 0 ? 'text-emerald-600 dark:text-emerald-400' : delta < 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-light'}`}>
                {delta > 0 ? `▲${delta}` : delta < 0 ? `▼${-delta}` : '·'}
              </span>
              <Image src={r.logo} alt="" width={18} height={18} className="h-[18px] w-[18px] shrink-0" />
              <Link href={`/club/${r.slug}`} className="min-w-0 flex-1 truncate font-semibold text-foreground hover:text-accent">{r.name}</Link>
              {score && <span className="text-xs font-bold text-accent">{score}</span>}
              <span className="w-8 text-right font-display text-base font-bold tabular-nums text-foreground">{r.points}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

'use client'

import { Match } from '@/data/types'
import { useLiveMatch } from '@/lib/live-scores'
import { formatTime } from '@/lib/utils'
import { useEffect } from 'react'
import { KickoffCountdown } from './KickoffCountdown'

/** Kickoff time, or the score and clock, in the coloured match hero; follows the live poll. */
export function LiveCentre({ match: initial }: { match: Match }) {
  const match = useLiveMatch(initial)
  const live = match.status === 'live'
  const score = `${match.score?.home ?? 0}-${match.score?.away ?? 0}`
  // Live score in the browser tab, like FotMob: people keep the tab open in the background
  useEffect(() => {
    if (!live) return
    const original = document.title
    document.title = `${score} ${match.homeTeam.shortName} – ${match.awayTeam.shortName}${match.clock ? ` (${match.clock})` : ''} | Eredivisie.tv`
    return () => {
      document.title = original
    }
  }, [live, score, match.clock, match.homeTeam.shortName, match.awayTeam.shortName])
  return (
    <div className="flex flex-col items-center gap-2">
      {match.status === 'postponed' ? (
        <>
          <span className="rounded-xl bg-accent-light px-4 py-2 text-2xl font-extrabold text-accent sm:text-3xl">Uitgesteld</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-light">Nieuwe datum volgt</span>
        </>
      ) : match.status === 'scheduled' ? (
        <>
          <span className="rounded-xl bg-accent-light px-4 py-2 text-3xl font-extrabold tabular-nums text-accent sm:text-4xl">{formatTime(match.date)}</span>
          <KickoffCountdown date={match.date} />
        </>
      ) : (
        <>
          <span className="text-4xl font-extrabold tabular-nums tracking-tight text-foreground sm:text-5xl">
            {match.score?.home ?? 0}<span className="mx-2 text-muted-light">–</span>{match.score?.away ?? 0}
          </span>
          {match.status === 'live' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#c8102e]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c8102e] opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#c8102e]" />
              </span>
              {match.clock ?? 'Live'}
            </span>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-light">Eindstand</span>
          )}
        </>
      )}
    </div>
  )
}

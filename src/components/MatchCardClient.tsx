'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Match, Club } from '@/data/types'
import { formatTime, formatDutchDate } from '@/lib/utils'
import { useFavoriteClub } from '@/lib/favorite-club'
import { useLiveMatch } from '@/lib/live-scores'
import { BroadcastBadge } from './BroadcastBadge'
import { OddsBar } from './OddsBar'
import { SHOW_ODDS } from '@/lib/betting'
import { KitShirt } from './KitShirt'

/** Minutes played from a clock like "67'" or "45'+2'", for the progress bar. */
function minutesPlayed(clock?: string): number | null {
  const n = parseInt(clock ?? '')
  return Number.isFinite(n) ? Math.min(n, 90) : null
}

/**
 * Bumps a counter whenever the score changes after the first render, so the
 * score can play a short pop animation when a goal comes in via the live poll.
 */
function useScoreFlash(match: Match): number {
  const key = match.score ? `${match.score.home}-${match.score.away}` : ''
  const [seen, setSeen] = useState(key)
  const [flash, setFlash] = useState(0)
  if (seen !== key) {
    setSeen(key)
    if (seen) setFlash((f) => f + 1)
  }
  return flash
}

function LiveClock({ clock, small = false }: { clock?: string; small?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-accent font-bold tabular-nums text-white ${
        small ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-xs'
      }`}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
      </span>
      {clock ?? 'Live'}
    </span>
  )
}


function Team({ club, winner, loser = false, large }: { club: Club; winner: boolean; loser?: boolean; large: boolean }) {
  const size = large ? 64 : 48
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <Image
        src={club.logo}
        alt=""
        width={size}
        height={size}
        className={`${large ? 'h-16 w-16' : 'h-12 w-12'} ${loser ? 'opacity-60 grayscale-[35%]' : ''}`}
      />
      {/* No kit shirt here: the large logo already identifies the club */}
      <span
        className={`line-clamp-2 w-full text-xs leading-tight sm:text-[13px] ${
          winner ? 'font-extrabold text-foreground' : loser ? 'font-semibold text-muted' : 'font-semibold text-foreground/80'
        }`}
      >
        {club.shortName}
      </span>
    </div>
  )
}

function Centre({ match, flash, large }: { match: Match; flash: number; large: boolean }) {
  if (match.status === 'postponed') {
    return (
      <div className="flex flex-col items-center gap-1">
        <span className="rounded-lg bg-accent-light px-3 py-1 text-sm font-bold uppercase tracking-wide text-accent">Uitgesteld</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-light">datum volgt</span>
      </div>
    )
  }
  if (match.status === 'scheduled') {
    return (
      <div className="flex flex-col items-center gap-1">
        {/* Kickoff like a scoreboard: big figures, no coloured box */}
        <span className={`font-display font-bold leading-none tabular-nums text-foreground ${large ? 'text-5xl' : 'text-4xl'}`}>
          {formatTime(match.date)}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-light">aftrap</span>
      </div>
    )
  }
  const live = match.status === 'live'
  // Scoreboard: after the final whistle the losing side's number steps back
  const finished = match.status === 'finished' && !!match.score
  const dimHome = finished && match.score!.home < match.score!.away
  const dimAway = finished && match.score!.away < match.score!.home
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span
        key={flash}
        className={`font-display font-bold leading-none tabular-nums text-foreground ${large || live ? 'text-5xl' : 'text-4xl'} ${flash ? 'score-pop' : ''}`}
      >
        <span className={dimHome ? 'text-muted-light' : ''}>{match.score?.home ?? 0}</span>
        <span className="mx-1.5 text-muted-light">–</span>
        <span className={dimAway ? 'text-muted-light' : ''}>{match.score?.away ?? 0}</span>
      </span>
      {live ? (
        <LiveClock clock={match.clock} />
      ) : (
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-light">eindstand</span>
      )}
    </div>
  )
}

/** Phone layout: one row per match (time or score, both teams, channel), about a third of the card height. */
function CompactRow({ match, homeWins, awayWins, hasOdds, flash, always = false }: { match: Match; homeWins: boolean; awayWins: boolean; hasOdds: boolean; flash: number; always?: boolean }) {
  const tv = match.broadcasts.find((b) => b.type === 'tv')
  const played = match.status === 'live' || match.status === 'finished'
  const live = match.status === 'live'
  const decided = match.status === 'finished' && (homeWins || awayWins)
  const teamRow = (club: Club, score: number | undefined, winner: boolean) => (
    <span className="flex min-w-0 items-center gap-2">
      <Image src={club.logo} alt="" width={20} height={20} className={`h-5 w-5 shrink-0 ${decided && !winner ? 'opacity-60' : ''}`} />
      <span className={`min-w-0 flex-1 truncate text-sm ${winner ? 'font-extrabold text-foreground' : decided ? 'font-semibold text-muted' : 'font-semibold text-foreground/85'}`}>{club.shortName}</span>
      <KitShirt club={club} size={18} />
      {played && (
        <span key={flash} className={`w-5 shrink-0 text-right font-display text-xl font-bold leading-none tabular-nums ${live ? 'text-accent' : decided && !winner ? 'text-muted-light' : 'text-foreground'} ${flash ? 'score-pop' : ''}`}>
          {score ?? 0}
        </span>
      )}
    </span>
  )
  return (
    <div className={`pointer-events-none relative z-10 flex items-center gap-3 px-3 py-2.5 ${always ? '' : 'sm:hidden'}`}>
      <div className="flex w-12 shrink-0 flex-col items-center">
        {match.status === 'postponed' ? (
          <span className="text-[10px] font-semibold uppercase leading-tight tracking-wider text-accent">Uitg.</span>
        ) : match.status === 'scheduled' ? (
          <span className="font-display text-lg font-bold leading-none tabular-nums text-accent">{formatTime(match.date)}</span>
        ) : live ? (
          <LiveClock clock={match.clock} small />
        ) : (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-light">Eind</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 border-l border-border pl-3">
        {teamRow(match.homeTeam, match.score?.home, homeWins)}
        {teamRow(match.awayTeam, match.score?.away, awayWins)}
      </div>
      <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-1.5">
        {tv && <BroadcastBadge broadcast={tv} />}
        {hasOdds && <OddsBar odds={match.odds!} />}
      </div>
    </div>
  )
}

/**
 * Compact match tile for a 2–3 column grid: home team left, away team right,
 * kickoff time or score in the middle, broadcast and odds in the footer.
 */
export function MatchCardClient({
  match,
  featured = false,
  showDate = false,
  link = true,
  label,
  watchNote = 'Ook in de ESPN Watch-app',
  row = false,
}: {
  /** List view on every screen size: one compact row (programma, uitslagen) */
  row?: boolean
  match: Match
  featured?: boolean
  showDate?: boolean
  /** Archived seasons have no match pages */
  link?: boolean
  /** Replaces the round label, e.g. "Champions League" */
  label?: string
  /** Footer line for upcoming matches */
  watchNote?: string
}) {
  const { favoriteId } = useFavoriteClub()
  match = useLiveMatch(match)
  const flash = useScoreFlash(match)
  const live = match.status === 'live'
  const minute = live ? minutesPlayed(match.clock) : null
  const isFavorite =
    favoriteId !== null && (match.homeTeam.id === favoriteId || match.awayTeam.id === favoriteId)

  const homeWins = match.status === 'finished' && !!match.score && match.score.home > match.score.away
  const awayWins = match.status === 'finished' && !!match.score && match.score.away > match.score.home
  const tvBroadcast = match.broadcasts.find((b) => b.type === 'tv')
  const hasOdds = !!match.odds && match.status === 'scheduled' && SHOW_ODDS
  // One pattern everywhere: the small pill, and the wider Unibet band only on the topper
  const oddsStrip = hasOdds && featured
  const contextLabel = label ?? (showDate
    ? formatDutchDate(match.date)
    : match.round
      ? `Speelronde ${match.round}`
      : 'Inhaalwedstrijd')

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition-shadow hover:shadow-md ${
        isFavorite ? 'ring-2 ring-(--club-color)' : live ? 'live-glow ring-2 ring-accent/60' : 'ring-1 ring-border'
      } ${featured ? 'sm:col-span-2' : ''}`}
    >
      {link && <Link
        href={`/wedstrijd/${match.slug}`}
        className="absolute inset-0 z-0 rounded-xl"
        aria-label={`${match.homeTeam.name} – ${match.awayTeam.name}`}
      />}

      {!featured && <CompactRow match={match} homeWins={homeWins} awayWins={awayWins} hasOdds={hasOdds} flash={flash} always={row} />}
      <div className={`${featured ? 'flex' : row ? 'hidden' : 'hidden sm:flex'} flex-1 flex-col`}>
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-3 px-4 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-light">
        <span className="shrink-0 whitespace-nowrap">
          {featured && (
            <span className="mr-2 rounded bg-accent px-1.5 py-0.5 text-[10px] font-extrabold text-white">Topper</span>
          )}
          {contextLabel}
        </span>
        {live ? (
          <span className="shrink-0 text-accent">Live · {match.clock ?? ''}</span>
        ) : (
          <span className="min-w-0 truncate text-right">{match.status === 'finished' ? 'Gespeeld' : match.venue ?? ''}</span>
        )}
      </div>

      <div className="pointer-events-none relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-4">
        <Team club={match.homeTeam} winner={homeWins} loser={awayWins} large={featured} />
        <Centre match={match} flash={flash} large={featured} />
        <Team club={match.awayTeam} winner={awayWins} loser={homeWins} large={featured} />
      </div>

      <div className="relative z-10 mt-auto flex items-center gap-2 border-t border-border px-4 py-2.5">
        {tvBroadcast && <BroadcastBadge broadcast={tvBroadcast} />}
        {hasOdds && !oddsStrip ? (
          <OddsBar odds={match.odds!} className="ml-auto" />
        ) : match.status === 'finished' ? (
          link ? <span className="pointer-events-none ml-auto text-[11px] font-semibold text-muted-light">Verloop →</span> : null
        ) : (
          <span className="pointer-events-none ml-auto whitespace-nowrap text-[11px] font-medium text-muted-light">{watchNote}</span>
        )}
      </div>
      {hasOdds && oddsStrip && <OddsBar odds={match.odds!} variant="strip" className="relative z-10 rounded-b-xl" />}
      </div>
      {minute !== null && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-0.5 bg-accent/15">
          <span className="block h-full bg-accent transition-[width] duration-700" style={{ width: `${(minute / 90) * 100}%` }} />
        </span>
      )}
    </article>
  )
}


import { Club, Match } from '@/data/types'
import { fetchSeasonArchive, seasonOptions } from './espn'

export type H2HMatch = Match & { season?: number }

/** True when a club reference (id or slug) is the given club. */
const isClub = (club: Club, ref: Pick<Club, 'id' | 'slug'>) => club.id === ref.id || club.slug === ref.slug

/** Every finished meeting between any two of the clubs in the archived seasons, newest first. */
export async function fetchArchivedMeetings(clubs: Pick<Club, 'id' | 'slug'>[]): Promise<H2HMatch[]> {
  const archives = await Promise.all((await seasonOptions()).filter((o) => !o.isCurrent).map((o) => fetchSeasonArchive(o.year)))
  const inSet = (c: Club) => clubs.some((ref) => isClub(c, ref))
  return archives
    .flatMap((a) => (a ? a.matchweeks.flatMap((w) => w.matches.map((m) => ({ ...m, season: a.year }))) : []))
    .filter((m) => m.status === 'finished' && m.score && inSet(m.homeTeam) && inSet(m.awayTeam) && !isClub(m.homeTeam, m.awayTeam))
    .sort((x, y) => y.date.localeCompare(x.date))
}

export type H2HRecord = {
  played: number
  aWins: number
  bWins: number
  draws: number
  aGoals: number
  bGoals: number
  /** Biggest win per side, by goal difference (then goals scored) */
  aBiggest?: H2HMatch
  bBiggest?: H2HMatch
}

/** Wins, draws, goals and biggest wins of a against b over the given meetings. */
export function headToHeadRecord(a: Pick<Club, 'id' | 'slug'>, matches: H2HMatch[]): H2HRecord {
  const r: H2HRecord = { played: 0, aWins: 0, bWins: 0, draws: 0, aGoals: 0, bGoals: 0 }
  const margin = (m: H2HMatch) => Math.abs(m.score!.home - m.score!.away) * 100 + Math.max(m.score!.home, m.score!.away)
  for (const m of matches) {
    if (!m.score) continue
    const aHome = isClub(m.homeTeam, a)
    const forA = aHome ? m.score.home : m.score.away
    const forB = aHome ? m.score.away : m.score.home
    r.played++
    r.aGoals += forA
    r.bGoals += forB
    if (forA > forB) {
      r.aWins++
      if (!r.aBiggest || margin(m) > margin(r.aBiggest)) r.aBiggest = m
    } else if (forB > forA) {
      r.bWins++
      if (!r.bBiggest || margin(m) > margin(r.bBiggest)) r.bBiggest = m
    } else r.draws++
  }
  return r
}

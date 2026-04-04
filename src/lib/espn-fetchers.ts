import { Match, StandingEntry, TopScorer, TopAssister } from '@/data/types'
import { enrichClubWithSlug } from '@/data/club-mapping'

const ESPN_API = 'https://site.api.espn.com/apis'
const LEAGUE = 'ned.1'
const REVALIDATE = 3600

// Re-export the full fetch for pages that need everything
export { fetchEredivisieData } from './espn'

// --- Standings only ---
export async function fetchStandings(): Promise<StandingEntry[]> {
  try {
    const res = await fetch(`${ESPN_API}/v2/sports/soccer/${LEAGUE}/standings`, {
      next: { revalidate: REVALIDATE },
    })
    if (!res.ok) return []
    const data = await res.json()
    const entries = data.children?.[0]?.standings?.entries ?? []

    return entries
      .map((entry: any) => {
        const stat = (name: string) => entry.stats.find((s: any) => s.name === name)?.value ?? 0
        return {
          position: 0,
          club: enrichClubWithSlug({
            id: entry.team.id,
            name: entry.team.displayName,
            shortName: entry.team.abbreviation,
            logo: entry.team.logo || entry.team.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${entry.team.id}.png`,
          }),
          played: stat('gamesPlayed'),
          won: stat('wins'),
          drawn: stat('ties'),
          lost: stat('losses'),
          goalsFor: stat('pointsFor'),
          goalsAgainst: stat('pointsAgainst'),
          points: stat('points'),
        }
      })
      .sort((a: StandingEntry, b: StandingEntry) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst))
      .map((entry: StandingEntry, i: number) => ({ ...entry, position: i + 1 }))
  } catch {
    return []
  }
}

// --- Leaders only ---
export async function fetchLeaders(): Promise<{ topScorers: TopScorer[]; topAssisters: TopAssister[] }> {
  try {
    const res = await fetch(`${ESPN_API}/site/v3/sports/soccer/${LEAGUE}/leaders?season=2025&seasontype=1`, {
      next: { revalidate: REVALIDATE },
    })
    if (!res.ok) return { topScorers: [], topAssisters: [] }
    const data = await res.json()
    const categories = data.leaders?.categories ?? []

    const goalsCategory = categories.find((c: any) => c.name === 'goalsLeaders') ?? categories.find((c: any) => c.name === 'goals')
    const assistsCategory = categories.find((c: any) => c.name === 'assistsLeaders') ?? categories.find((c: any) => c.name === 'assists')

    const topScorers: TopScorer[] = (goalsCategory?.leaders ?? []).slice(0, 15).map((l: any, i: number) => {
      const matchesMatch = l.displayValue.match(/Matches:\s*(\d+)/)
      return {
        position: i + 1,
        name: l.athlete.displayName,
        goals: Math.round(l.value),
        matches: matchesMatch ? parseInt(matchesMatch[1]) : 0,
        flag: l.athlete.flag?.href,
      }
    })

    const topAssisters: TopAssister[] = (assistsCategory?.leaders ?? []).slice(0, 15).map((l: any, i: number) => {
      const matchesMatch = l.displayValue.match(/Matches:\s*(\d+)/)
      return {
        position: i + 1,
        name: l.athlete.displayName,
        assists: Math.round(l.value),
        matches: matchesMatch ? parseInt(matchesMatch[1]) : 0,
        flag: l.athlete.flag?.href,
      }
    })

    return { topScorers, topAssisters }
  } catch {
    return { topScorers: [], topAssisters: [] }
  }
}

// --- Live scores (minimal payload for polling) ---
export async function fetchLiveScores(): Promise<{ id: string; status: Match['status']; score?: { home: number; away: number } }[]> {
  try {
    const res = await fetch(`${ESPN_API}/site/v2/sports/soccer/${LEAGUE}/scoreboard`, {
      cache: 'no-store',
    })
    if (!res.ok) return []
    const data = await res.json()

    return (data.events ?? []).map((event: any) => {
      const comp = event.competitions[0]
      const home = comp.competitors.find((c: any) => c.homeAway === 'home')
      const away = comp.competitors.find((c: any) => c.homeAway === 'away')
      const statusName = comp.status.type.name
      const state = comp.status.type.state

      let status: Match['status'] = 'scheduled'
      if (comp.status.type.completed || statusName === 'STATUS_FULL_TIME' || statusName === 'STATUS_FINAL') {
        status = 'finished'
      } else if (state === 'in') {
        status = 'live'
      }

      return {
        id: event.id,
        status,
        score: status !== 'scheduled' ? {
          home: parseInt(home?.score) || 0,
          away: parseInt(away?.score) || 0,
        } : undefined,
      }
    })
  } catch {
    return []
  }
}

// --- Single match by ID ---
export async function fetchMatchById(id: string): Promise<Match | null> {
  try {
    const res = await fetch(`${ESPN_API}/site/v2/sports/soccer/${LEAGUE}/summary?event=${id}`, {
      next: { revalidate: 300 },
    })
    if (!res.ok) return null
    const data = await res.json()

    const header = data.header
    if (!header) return null

    const comp = header.competitions?.[0]
    if (!comp) return null

    const home = comp.competitors?.find((c: any) => c.homeAway === 'home')
    const away = comp.competitors?.find((c: any) => c.homeAway === 'away')
    if (!home || !away) return null

    const statusName = comp.status?.type?.name ?? ''
    const state = comp.status?.type?.state ?? ''
    let status: Match['status'] = 'scheduled'
    if (comp.status?.type?.completed || statusName === 'STATUS_FULL_TIME' || statusName === 'STATUS_FINAL') {
      status = 'finished'
    } else if (state === 'in') {
      status = 'live'
    }

    return {
      id: id,
      homeTeam: enrichClubWithSlug({
        id: home.team.id,
        name: home.team.displayName,
        shortName: home.team.abbreviation,
        logo: home.team.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${home.team.id}.png`,
      }),
      awayTeam: enrichClubWithSlug({
        id: away.team.id,
        name: away.team.displayName,
        shortName: away.team.abbreviation,
        logo: away.team.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${away.team.id}.png`,
      }),
      date: header.gameDate ?? comp.date ?? new Date().toISOString(),
      status,
      score: status !== 'scheduled' ? {
        home: parseInt(home.score) || 0,
        away: parseInt(away.score) || 0,
      } : undefined,
      broadcasts: [
        { name: 'ESPN', type: 'tv' },
        { name: 'ESPN.nl', type: 'online', url: 'https://www.espn.nl' },
      ],
    }
  } catch {
    return null
  }
}

// --- All matches for a club (by ESPN team ID) ---
export async function fetchClubMatches(espnTeamId: string): Promise<{ upcoming: Match[]; recent: Match[] }> {
  try {
    const now = new Date()
    const start = new Date(now)
    start.setMonth(start.getMonth() - 3)
    const end = new Date(now)
    end.setMonth(end.getMonth() + 2)
    const fmt = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '')

    const res = await fetch(
      `${ESPN_API}/site/v2/sports/soccer/${LEAGUE}/scoreboard?dates=${fmt(start)}-${fmt(end)}&limit=400`,
      { next: { revalidate: REVALIDATE } }
    )
    if (!res.ok) return { upcoming: [], recent: [] }
    const data = await res.json()

    const allMatches: Match[] = (data.events ?? [])
      .map((event: any) => {
        const comp = event.competitions[0]
        const home = comp.competitors.find((c: any) => c.homeAway === 'home')
        const away = comp.competitors.find((c: any) => c.homeAway === 'away')
        if (!home || !away) return null

        if (home.team.id !== espnTeamId && away.team.id !== espnTeamId) return null

        const statusName = comp.status.type.name
        const state = comp.status.type.state
        let status: Match['status'] = 'scheduled'
        if (comp.status.type.completed || statusName === 'STATUS_FULL_TIME' || statusName === 'STATUS_FINAL') {
          status = 'finished'
        } else if (state === 'in') {
          status = 'live'
        }

        return {
          id: event.id,
          homeTeam: enrichClubWithSlug({
            id: home.team.id,
            name: home.team.displayName,
            shortName: home.team.abbreviation,
            logo: home.team.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${home.team.id}.png`,
          }),
          awayTeam: enrichClubWithSlug({
            id: away.team.id,
            name: away.team.displayName,
            shortName: away.team.abbreviation,
            logo: away.team.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${away.team.id}.png`,
          }),
          date: event.date,
          status,
          score: status !== 'scheduled' ? {
            home: parseInt(home.score) || 0,
            away: parseInt(away.score) || 0,
          } : undefined,
          broadcasts: [
            { name: 'ESPN', type: 'tv' as const },
            { name: 'ESPN.nl', type: 'online' as const, url: 'https://www.espn.nl' },
          ],
        } as Match
      })
      .filter(Boolean) as Match[]

    const sorted = allMatches.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const recent = sorted.filter((m) => m.status === 'finished').slice(-5).reverse()
    const upcoming = sorted.filter((m) => m.status === 'scheduled' || m.status === 'live').slice(0, 5)

    return { upcoming, recent }
  } catch {
    return { upcoming: [], recent: [] }
  }
}

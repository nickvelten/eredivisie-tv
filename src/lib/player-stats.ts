import { Player } from '@/data/types'
import { reportFeedFailure, sharedData } from '@/lib/shared-data'

const CORE_API = 'https://sports.core.api.espn.com/v2/sports/soccer/leagues'
const REVALIDATE = 3600

/**
 * Detailed Eredivisie season statistics for one player, from ESPN's core API.
 * The roster endpoint only has the basics (goals, cards, shots); this one adds
 * minutes, starts, clean sheets and the defensive numbers.
 */
export type DetailedStats = {
  appearances: number
  starts: number
  minutes: number
  goals: number
  assists: number
  shots: number
  shotsOnTarget: number
  chancesCreated: number
  bigChancesCreated: number
  passes: number
  passPct: number // 0-100
  duels: number
  duelsWon: number
  tackles: number
  tacklesWon: number
  interceptions: number
  clearances: number
  blockedShots: number
  recoveries: number
  crosses: number
  cleanSheets: number
  goalsConceded: number
  saves: number
  shotsFaced: number
  penaltiesFaced: number
  penaltiesSaved: number
  yellowCards: number
  redCards: number
}

interface CoreStats {
  splits?: { categories?: Array<{ name: string; stats?: Array<{ name: string; value?: number }> }> }
}

async function loadDetailedStats(playerId: string, seasonYear: number, league = 'ned.1'): Promise<DetailedStats | null> {
  try {
    const res = await fetch(`${CORE_API}/${league}/seasons/${seasonYear}/types/1/athletes/${playerId}/statistics`, {
      next: { revalidate: REVALIDATE },
    })
    if (!res.ok) {
      reportFeedFailure(res.status)
      return null
    }
    const data: CoreStats = await res.json()
    const cats = data.splits?.categories ?? []
    if (cats.length === 0) return null
    const v = (cat: string, name: string) => cats.find((c) => c.name === cat)?.stats?.find((s) => s.name === name)?.value ?? 0
    const n = (cat: string, name: string) => Math.round(v(cat, name))
    return {
      appearances: n('general', 'appearances'),
      starts: n('general', 'starts'),
      minutes: n('general', 'minutes'),
      goals: n('offensive', 'totalGoals'),
      assists: n('offensive', 'goalAssists'),
      shots: n('offensive', 'totalShots'),
      shotsOnTarget: n('offensive', 'shotsOnTarget'),
      chancesCreated: n('offensive', 'shotAssists'),
      bigChancesCreated: n('offensive', 'bigChanceCreated'),
      passes: n('offensive', 'totalPasses'),
      passPct: Math.round(v('general', 'passPct') * 100),
      duels: n('general', 'duels'),
      duelsWon: n('general', 'duelsWon'),
      tackles: n('defensive', 'totalTackles'),
      tacklesWon: n('defensive', 'effectiveTackles'),
      interceptions: n('defensive', 'interceptions'),
      clearances: n('defensive', 'totalClearance'),
      blockedShots: n('defensive', 'blockedShots'),
      recoveries: n('defensive', 'recoveries'),
      crosses: n('offensive', 'totalCrosses'),
      cleanSheets: n('goalKeeping', 'cleanSheet'),
      goalsConceded: n('goalKeeping', 'goalsConceded'),
      saves: n('goalKeeping', 'saves'),
      shotsFaced: n('goalKeeping', 'shotsFaced'),
      penaltiesFaced: n('goalKeeping', 'penaltyKicksFaced'),
      penaltiesSaved: n('goalKeeping', 'penaltyKicksSaved'),
      yellowCards: n('general', 'yellowCards'),
      redCards: n('general', 'redCards'),
    }
  } catch (error) {
    console.error(`ESPN core stats failed for athlete ${playerId}:`, error)
    reportFeedFailure()
    return null
  }
}

const sharedStats = sharedData('detailed-stats', REVALIDATE, async (seasonYear: number, ids: string) =>
  Object.fromEntries(await Promise.all(ids.split(',').map(async (id) => [id, await loadDetailedStats(id, seasonYear)] as const)))
)

/** Detailed statistics of a group of players, by player id. Everyone in the group shares one cache entry, whatever the order. */
export async function fetchDetailedStats(playerIds: string[], seasonYear: number): Promise<Record<string, DetailedStats | null>> {
  return playerIds.length > 0 ? sharedStats(seasonYear, [...playerIds].sort().join(',')) : {}
}

/** Per 90 minutes, or 0 without minutes. */
export function per90(value: number, minutes: number): number {
  return minutes > 0 ? (value * 90) / minutes : 0
}

/**
 * A rough role within the position, from how a player plays: ESPN only gives
 * the line (defender, midfielder, forward). Central defenders clear the ball
 * far more than they cross it, full-backs the other way round; a holding
 * midfielder wins the ball back, an attacking one creates chances; a winger
 * crosses and creates, a striker shoots. Used only to rank similar teammates.
 */
export type Role = 'centraal' | 'flank' | 'verdedigend' | 'aanvallend' | 'spits' | 'vleugel'

export function roleOf(player: Player, s: DetailedStats | null): Role | undefined {
  if (!s || s.minutes < 90) return undefined
  const m = s.minutes
  switch (player.position) {
    case 'Verdediger':
      return per90(s.clearances, m) >= 1.5 * per90(s.crosses, m) + 1 ? 'centraal' : 'flank'
    case 'Middenvelder':
      return per90(s.tackles + s.interceptions, m) >= per90(s.chancesCreated + s.shots, m) ? 'verdedigend' : 'aanvallend'
    case 'Aanvaller':
      return per90(s.crosses + s.chancesCreated, m) > per90(s.shots, m) ? 'vleugel' : 'spits'
    default:
      return undefined
  }
}

const PREFIXES = new Set(['van', 'de', 'der', 'den', 'het', "'t", 'ter', 'ten', 'te', 'in', 'op', 'la', 'le', 'da', 'di', 'do', 'dos', 'das', 'du', 'del', 'della', 'el', 'al', 'st.', 'st', 'saint', 'mac', 'mc', 'von', 'zu', 'bin', 'ben'])

/**
 * The surname to use in headings ("St. Juste", "Van de Ven"). ESPN's lastName
 * when it fits the display name; otherwise everything from the first name
 * particle on, or the last word. Capitalised, as Dutch does for a surname
 * without a first name in front of it.
 */
export function surname(player: Pick<Player, 'name' | 'lastName'>): string {
  const name = player.name.trim()
  let last = player.lastName?.trim()
  if (!last || !name.endsWith(last) || last === name) {
    const words = name.split(/\s+/)
    const i = words.findIndex((w, idx) => idx > 0 && idx < words.length - 1 && PREFIXES.has(w.toLowerCase()))
    last = words.length === 1 ? name : i > 0 ? words.slice(i).join(' ') : words[words.length - 1]
  }
  return last.charAt(0).toUpperCase() + last.slice(1)
}

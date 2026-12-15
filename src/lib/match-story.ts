import { Club, EredivisieData, FormResult, Match, MatchEvent, Player, StandingEntry } from '@/data/types'
import { computeTable } from '@/lib/table'
import { formatDutchDate, formatTime, isUpcoming } from '@/lib/utils'

/**
 * Written preview and match report, built from the data we already have
 * (table, form, home and away record, scorers, earlier meeting). Gives every
 * match page its own text instead of only tables. Plain sentences, no betting.
 */

function list(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} en ${items[items.length - 1]}`
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

function formSentence(club: Club, form?: FormResult[]): string | null {
  if (!form || form.length < 3) return null
  const w = form.filter((r) => r === 'W').length
  const l = form.filter((r) => r === 'L').length
  const n = form.length
  // Streak from the most recent match backwards
  let unbeaten = 0
  for (const r of [...form].reverse()) {
    if (r === 'L') break
    unbeaten++
  }
  let winless = 0
  for (const r of [...form].reverse()) {
    if (r === 'W') break
    winless++
  }
  if (w === n) return `${club.shortName} won alle laatste ${n} competitieduels.`
  if (l === n) return `${club.shortName} verloor de laatste ${n} competitieduels.`
  if (unbeaten >= 3) return `${club.shortName} is al ${unbeaten} wedstrijden ongeslagen (${w} van de laatste ${n} gewonnen).`
  if (winless >= 3) return `${club.shortName} wacht al ${winless} wedstrijden op een zege.`
  return `${club.shortName} won ${w} van de laatste ${n} competitieduels en verloor er ${l}.`
}

function record(row: StandingEntry | undefined): string | null {
  if (!row || row.played === 0) return null
  return `${plural(row.points, 'punt', 'punten')} uit ${plural(row.played, 'wedstrijd', 'wedstrijden')} (${row.won} gewonnen, ${row.drawn} gelijk, ${row.lost} verloren)`
}

function perMatch(goals: number, played: number): string {
  return (goals / played).toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export function previewStory(match: Match, data: EredivisieData, players: Player[]): string[] {
  const { homeTeam: home, awayTeam: away } = match
  const out: string[] = []
  const tv = match.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'
  const online = match.broadcasts.find((b) => b.type === 'online')?.name

  out.push(
    `${home.name} ontvangt ${away.name} op ${formatDutchDate(match.date)} om ${formatTime(match.date)}${match.venue ? ` in ${match.venue}` : ''}${match.round ? `, in speelronde ${match.round}` : ''}. ` +
      `De wedstrijd is live te zien op ${tv}${online ? ` en online via ${online}` : ''}.`
  )

  const h = data.standings.find((s) => s.club.id === home.id)
  const a = data.standings.find((s) => s.club.id === away.id)
  const clubs = data.standings.length || 18
  if (h && a && h.played > 0) {
    let s = `${home.shortName} staat ${h.position}e met ${plural(h.points, 'punt', 'punten')} uit ${h.played} duels, ${away.shortName} is ${a.position}e met ${plural(a.points, 'punt', 'punten')}.`
    const [top, bottom] = h.position < a.position ? [h, a] : [a, h]
    const gap = top.points - bottom.points
    if (h.position <= 3 && a.position <= 3) s += ' Een duel tussen twee clubs uit de top drie.'
    else if (h.position > clubs - 3 && a.position > clubs - 3) s += ' Een belangrijk duel onderin: beide clubs staan in de gevarenzone.'
    if (gap > 0 && gap < 3) s += ` Bij winst passeert ${bottom.club.shortName} de tegenstander in de stand.`
    else if (gap === 0) s += ' Beide clubs hebben evenveel punten.'
    else if (gap >= 10) s += ` Het verschil is ${gap} punten.`
    out.push(s)
  }

  const form = [formSentence(home, h?.form), formSentence(away, a?.form)].filter(Boolean)
  if (form.length) out.push(form.join(' '))

  const homeTable = computeTable(data.allMatches, data.clubs, { scope: 'home' }).find((r) => r.club.id === home.id)
  const awayTable = computeTable(data.allMatches, data.clubs, { scope: 'away' }).find((r) => r.club.id === away.id)
  const hr = record(homeTable)
  const ar = record(awayTable)
  if (hr && ar) out.push(`Thuis haalde ${home.shortName} dit seizoen ${hr}. ${away.shortName} haalde in uitwedstrijden ${ar}.`)

  if (h && a && h.played > 0 && a.played > 0) {
    const scorer = (club: Club) =>
      players.filter((p) => p.club.id === club.id && p.stats.goals > 0).sort((x, y) => y.stats.goals - x.stats.goals)[0]
    const hs = scorer(home)
    const as = scorer(away)
    let s = `${home.shortName} scoort gemiddeld ${perMatch(h.goalsFor, h.played)} keer per wedstrijd en krijgt er ${perMatch(h.goalsAgainst, h.played)} tegen; bij ${away.shortName} is dat ${perMatch(a.goalsFor, a.played)} voor en ${perMatch(a.goalsAgainst, a.played)} tegen.`
    const scorers = [hs && `${hs.name} (${plural(hs.stats.goals, 'goal', 'goals')}) bij ${home.shortName}`, as && `${as.name} (${plural(as.stats.goals, 'goal', 'goals')}) bij ${away.shortName}`].filter(Boolean) as string[]
    if (scorers.length) s += ` Topscorers zijn ${list(scorers)}.`
    out.push(s)
  }

  const earlier = data.allMatches
    .filter(
      (m) =>
        m.id !== match.id &&
        m.status === 'finished' &&
        m.score &&
        ((m.homeTeam.id === home.id && m.awayTeam.id === away.id) || (m.homeTeam.id === away.id && m.awayTeam.id === home.id))
    )
    .sort((x, y) => y.date.localeCompare(x.date))[0]
  if (earlier?.score) {
    const { home: gh, away: ga } = earlier.score
    const result =
      gh === ga
        ? `eindigde het ${gh}-${ga} gelijk`
        : `won ${gh > ga ? earlier.homeTeam.shortName : earlier.awayTeam.shortName} met ${Math.max(gh, ga)}-${Math.min(gh, ga)}`
    out.push(`Eerder dit seizoen ${result} (${earlier.homeTeam.shortName} thuis, ${formatDutchDate(earlier.date)}).`)
  }

  return out
}

function minuteLabel(e: MatchEvent): string {
  if (e.type === 'penalty') return `${e.minute} strafschop`
  if (e.type === 'own-goal') return `${e.minute} eigen doelpunt`
  return e.minute
}

/** "Bakker (12', 40'), De Vries (77' strafschop)": one entry per player, in order of the first goal. */
function scorerLabels(goals: MatchEvent[]): string[] {
  const byPlayer = new Map<string, string[]>()
  for (const e of goals) byPlayer.set(e.player, [...(byPlayer.get(e.player) ?? []), minuteLabel(e)])
  return [...byPlayer].map(([player, minutes]) => `${player} (${minutes.join(', ')})`)
}

export function reportStory(match: Match, data: EredivisieData, archived: boolean): string[] {
  if (isUpcoming(match) || !match.score) return []
  const { homeTeam: home, awayTeam: away, score } = match
  const out: string[] = []
  const where = match.venue ? ` in ${match.venue}` : ''
  const margin = Math.abs(score.home - score.away)
  if (score.home === score.away) {
    out.push(`${home.name} en ${away.name} speelden ${formatDutchDate(match.date)}${where} met ${score.home}-${score.away} gelijk.`)
  } else {
    const homeWon = score.home > score.away
    const [winner, loser] = homeWon ? [home, away] : [away, home]
    const verb = margin >= 3 ? 'won ruim' : 'won'
    out.push(
      homeWon
        ? `${winner.name} ${verb} ${formatDutchDate(match.date)}${where} met ${score.home}-${score.away} van ${loser.name}.`
        : `${winner.name} ${verb} ${formatDutchDate(match.date)} met ${score.home}-${score.away} bij ${loser.name}${where}.`
    )
  }

  const events = match.events ?? []
  // ESPN credits an own goal to the team that benefits from it
  const goals = (id: string) => events.filter((e) => e.teamId === id && ['goal', 'penalty', 'own-goal'].includes(e.type))
  const parts: string[] = []
  for (const club of [home, away]) {
    const g = goals(club.id)
    const names = scorerLabels(g)
    if (names.length) parts.push(`voor ${club.shortName} scoorde${names.length > 1 ? 'n' : ''} ${list(names)}`)
  }
  if (parts.length) {
    const s = parts.join('; ')
    out.push(`${s.charAt(0).toUpperCase()}${s.slice(1)}.`)
  }
  const reds = events.filter((e) => e.type === 'red')
  const named = reds.filter((e) => e.player)
  if (named.length) out.push(`${list(named.map((e) => `${e.player} (${e.minute})`))} ${named.length > 1 ? 'kregen' : 'kreeg'} een rode kaart.`)
  for (const e of reds.filter((r) => !r.player)) {
    const club = e.teamId === home.id ? home : e.teamId === away.id ? away : null
    if (club) out.push(`Bij ${club.shortName} werd een speler met rood weggestuurd (${e.minute}).`)
  }

  if (!archived) {
    const h = data.standings.find((s) => s.club.id === home.id)
    const a = data.standings.find((s) => s.club.id === away.id)
    if (h && a) out.push(`In de stand is ${home.shortName} nu ${h.position}e met ${plural(h.points, 'punt', 'punten')}, ${away.shortName} staat ${a.position}e met ${plural(a.points, 'punt', 'punten')}.`)
  }
  return out
}

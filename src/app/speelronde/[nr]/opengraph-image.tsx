import { fetchEredivisieData } from '@/lib/espn'
import { ogCard, OG_SIZE } from '@/lib/og'
import { formatTime } from '@/lib/utils'

export const alt = 'Speelronde op Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

/** The round on a card: the fixtures with kickoff times, or the results once played. */
export default async function Image({ params }: { params: Promise<{ nr: string }> }) {
  const { nr } = await params
  const { matchweeks } = await fetchEredivisieData()
  const week = matchweeks.find((w) => String(w.round) === nr)
  if (!week) return ogCard({ title: 'Eredivisie op TV' })
  const sorted = [...week.matches].sort((a, b) => a.date.localeCompare(b.date))
  const played = sorted.every((m) => m.status === 'finished')
  const lines = sorted
    .slice(0, 4)
    .map((m) => (m.status === 'finished' && m.score ? `${m.homeTeam.shortName} ${m.score.home}-${m.score.away} ${m.awayTeam.shortName}` : `${formatTime(m.date)} ${m.homeTeam.shortName} – ${m.awayTeam.shortName}`))
  return ogCard({
    eyebrow: week.label,
    title: played ? `Speelronde ${week.round}: alle uitslagen` : `Speelronde ${week.round} op TV`,
    subtitle: lines.join('  ·  ') + (sorted.length > 4 ? '  ·  …' : ''),
  })
}

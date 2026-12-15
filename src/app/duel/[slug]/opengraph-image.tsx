import { findDuel } from '@/lib/espn'
import { clubHeroColor, distinctColors } from '@/lib/hero-color'
import { ogCard, OG_SIZE } from '@/lib/og'
import { formatDutchDate, formatTime, isUpcoming } from '@/lib/utils'

export const alt = 'Onderling duel op Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await findDuel(slug)
  if (!result) return ogCard({ title: 'Eredivisie op TV' })
  const { clubs: [a, b], data } = result
  const next = data.allMatches
    .filter((m) => isUpcoming(m) && ((m.homeTeam.id === a.id && m.awayTeam.id === b.id) || (m.homeTeam.id === b.id && m.awayTeam.id === a.id)))
    .sort((x, y) => x.date.localeCompare(y.date))[0]
  const tv = next?.broadcasts.find((x) => x.type === 'tv')?.name ?? 'ESPN'
  const home = next?.homeTeam ?? a
  const away = next?.awayTeam ?? b
  const [color, colorTo] = distinctColors([clubHeroColor(home), clubHeroColor(away)])
  return ogCard({
    eyebrow: next ? `${formatDutchDate(next.date)} · ${formatTime(next.date)}` : 'Onderling duel',
    title: `${home.shortName} – ${away.shortName}`,
    subtitle: next ? `Live op ${tv}` : 'Uitslagen en historie',
    logos: [home.logo, away.logo],
    color,
    colorTo,
  })
}

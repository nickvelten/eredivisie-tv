import { findDuel } from '@/lib/espn'
import { clubHeroColor, distinctColors } from '@/lib/hero-color'
import { formatAmsTime, formatEnglishDate } from '@/lib/i18n'
import { ogCard, OG_FOOTER_EN, OG_SIZE } from '@/lib/og'
import { isUpcoming } from '@/lib/utils'

export const alt = 'Head-to-head on Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await findDuel(slug)
  if (!result) return ogCard({ title: 'Eredivisie on TV', footer: OG_FOOTER_EN })
  const { clubs: [a, b], data } = result
  const next = data.allMatches
    .filter((m) => isUpcoming(m) && ((m.homeTeam.id === a.id && m.awayTeam.id === b.id) || (m.homeTeam.id === b.id && m.awayTeam.id === a.id)))
    .sort((x, y) => x.date.localeCompare(y.date))[0]
  const home = next?.homeTeam ?? a
  const away = next?.awayTeam ?? b
  const tv = next?.broadcasts.find((x) => x.type === 'tv')?.name ?? 'ESPN'
  const [color, colorTo] = distinctColors([clubHeroColor(home), clubHeroColor(away)])
  return ogCard({
    eyebrow: next ? `${formatEnglishDate(next.date)} · ${formatAmsTime(next.date)} CET` : 'Head-to-head',
    title: `${home.shortName} vs ${away.shortName}`,
    subtitle: next ? `Live on ${tv} in the Netherlands` : 'Every recent meeting',
    logos: [home.logo, away.logo],
    color,
    colorTo,
    footer: OG_FOOTER_EN,
  })
}

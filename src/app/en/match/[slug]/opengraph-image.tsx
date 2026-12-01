import { findMatch } from '@/lib/espn'
import { clubTheme } from '@/lib/color'
import { formatAmsTime, formatEnglishDate } from '@/lib/i18n'
import { ogCard, OG_FOOTER_EN, OG_SIZE } from '@/lib/og'

export const alt = 'Match on Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await findMatch(slug)
  if (!result) return ogCard({ title: 'Eredivisie on TV', footer: OG_FOOTER_EN })
  const { match } = result
  const theme = clubTheme(match.homeTeam.color)
  const tv = match.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'
  const finished = match.status === 'finished' && match.score
  return ogCard({
    eyebrow: finished ? 'Result' : `${formatEnglishDate(match.date)} · ${formatAmsTime(match.date)} CET`,
    title: finished
      ? `${match.homeTeam.shortName} ${match.score!.home}-${match.score!.away} ${match.awayTeam.shortName}`
      : `${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`,
    subtitle: finished ? 'Eredivisie' : `Live on ${tv} in the Netherlands`,
    logos: [match.homeTeam.logo, match.awayTeam.logo],
    color: theme.heroFrom,
    colorTo: theme.heroTo,
    footer: OG_FOOTER_EN,
  })
}

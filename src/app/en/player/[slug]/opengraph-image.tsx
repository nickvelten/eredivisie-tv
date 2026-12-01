import { englishPosition, findPlayer } from '@/lib/players'
import { clubTheme } from '@/lib/color'
import { plural } from '@/lib/i18n'
import { ogCard, OG_FOOTER_EN, OG_SIZE } from '@/lib/og'

export const alt = 'Player on Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await findPlayer(slug)
  if (!result) return ogCard({ title: 'Eredivisie on TV', footer: OG_FOOTER_EN })
  const { player } = result
  const s = player.stats
  const theme = clubTheme(player.club.color)
  const stats =
    s.appearances === 0
      ? 'No minutes yet this season'
      : player.position === 'Keeper'
        ? `${plural(s.appearances, 'appearance')} · ${plural(s.saves, 'save')}`
        : `${plural(s.appearances, 'appearance')} · ${plural(s.goals, 'goal')} · ${plural(s.assists, 'assist')}`
  return ogCard({
    eyebrow: `${englishPosition(player.position)} · ${player.club.shortName}`,
    title: player.name,
    subtitle: stats,
    logos: [player.headshot ?? player.club.logo],
    color: theme.heroFrom,
    colorTo: theme.heroTo,
    footer: OG_FOOTER_EN,
  })
}

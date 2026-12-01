import { findClubBySlug } from '@/lib/espn'
import { clubTheme } from '@/lib/color'
import { ordinal } from '@/lib/i18n'
import { ogCard, OG_FOOTER_EN, OG_SIZE } from '@/lib/og'

export const alt = 'Club page on Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await findClubBySlug(slug)
  if (!result) return ogCard({ title: 'Eredivisie on TV', footer: OG_FOOTER_EN })
  const { club, data } = result
  const theme = clubTheme(club.color)
  const standing = data.standings.find((s) => s.club.id === club.id)
  return ogCard({
    eyebrow: 'Fixtures · TV channel · results',
    title: `${club.name} on TV`,
    subtitle: standing ? `${ordinal(standing.position)} in the Eredivisie · ${standing.points} points` : undefined,
    logos: [club.logo],
    color: theme.heroFrom,
    colorTo: theme.heroTo,
    footer: OG_FOOTER_EN,
  })
}

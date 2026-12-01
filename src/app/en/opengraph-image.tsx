import { ogCard, OG_FOOTER_EN, OG_SIZE } from '@/lib/og'

export const alt = 'Eredivisie.tv in English'
export const size = OG_SIZE
export const contentType = 'image/png'

/** Default English card for every /en page without its own image. */
export default function Image() {
  return ogCard({ eyebrow: 'The Dutch Eredivisie in English', title: 'Eredivisie on TV', subtitle: 'Kickoff times in your time zone, channels, table and results', footer: OG_FOOTER_EN })
}

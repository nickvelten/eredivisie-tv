import { Club } from '@/data/types'
import { kitBackground } from '@/lib/kits'

/**
 * Small shirt in the club's home kit. The shape is a CSS mask over the kit
 * pattern, so it costs no image requests; a hairline outline keeps white
 * kits visible on white cards (see .kit-shirt in globals.css).
 */
export function KitShirt({ club, size = 18 }: { club: Pick<Club, 'slug' | 'color' | 'shortName'>; size?: number }) {
  return (
    <span className="kit-shirt" style={{ width: size, height: size }} title={`Tenue ${club.shortName}`} aria-hidden="true">
      <span style={{ background: kitBackground(club.slug, club.color) }} />
    </span>
  )
}

'use client'

import { useFavoriteClub } from './FavoriteClubProvider'
import { espnIdToSlug, slugToDisplayName } from '@/data/club-mapping'

const clubOptions = Object.values(espnIdToSlug)
  .sort((a, b) => (slugToDisplayName[a] ?? a).localeCompare(slugToDisplayName[b] ?? b))

export function FavoriteClubSelector() {
  const { favoriteSlug, setFavoriteSlug } = useFavoriteClub()

  return (
    <select
      value={favoriteSlug ?? ''}
      onChange={(e) => setFavoriteSlug(e.target.value || null)}
      className="rounded-lg border border-black/10 bg-white px-2 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent/30 focus:border-accent focus:outline-none"
      aria-label="Kies je favoriete club"
    >
      <option value="">⭐ Mijn club</option>
      {clubOptions.map((slug) => (
        <option key={slug} value={slug}>
          {slugToDisplayName[slug] ?? slug}
        </option>
      ))}
    </select>
  )
}

'use client'

import { useFavoriteClub } from './FavoriteClubProvider'
import { slugToEspnId, slugToDisplayName } from '@/data/club-mapping'

export function ClubFilter({
  enabled,
  onToggle,
}: {
  enabled: boolean
  onToggle: (enabled: boolean) => void
}) {
  const { favoriteSlug } = useFavoriteClub()

  if (!favoriteSlug) return null

  const clubName = slugToDisplayName[favoriteSlug] ?? favoriteSlug

  return (
    <button
      onClick={() => onToggle(!enabled)}
      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
        enabled
          ? 'bg-accent text-white shadow-sm'
          : 'bg-white text-muted ring-1 ring-black/5 hover:text-foreground'
      }`}
    >
      {enabled ? `✕ Alleen ${clubName}` : `Alleen ${clubName}`}
    </button>
  )
}

// Helper to filter matches by favourite club
export function filterByClub<T extends { homeTeam: { id: string }; awayTeam: { id: string } }>(
  matches: T[],
  favoriteSlug: string | null,
  filterEnabled: boolean
): T[] {
  if (!filterEnabled || !favoriteSlug) return matches
  const espnId = slugToEspnId[favoriteSlug]
  if (!espnId) return matches
  return matches.filter((m) => m.homeTeam.id === espnId || m.awayTeam.id === espnId)
}

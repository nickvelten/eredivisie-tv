import { ImageResponse } from 'next/og'
import { slugToEspnId, slugToDisplayName } from '@/data/club-mapping'
import { fetchStandings } from '@/lib/espn-fetchers'

export const runtime = 'nodejs'
export const alt = 'Club'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const name = slugToDisplayName[slug] ?? slug
  const espnId = slugToEspnId[slug]
  const standings = await fetchStandings()
  const standing = standings.find((s) => s.club.id === espnId)

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          backgroundColor: '#f8f9fa',
          fontFamily: 'sans-serif',
          gap: 16,
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 800, color: '#1a1a2e' }}>{name}</div>
        {standing && (
          <div style={{ fontSize: 28, color: '#64748b' }}>
            {standing.position}e plaats — {standing.points} punten
          </div>
        )}
        <div style={{ fontSize: 20, color: '#94a3b8', marginTop: 8 }}>eredivisie.tv</div>
      </div>
    ),
    { ...size }
  )
}

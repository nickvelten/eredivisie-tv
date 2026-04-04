import { ImageResponse } from 'next/og'
import { fetchMatchById } from '@/lib/espn-fetchers'

export const runtime = 'nodejs'
export const alt = 'Wedstrijd'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const match = await fetchMatchById(id)

  if (!match) {
    return new ImageResponse(
      (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', backgroundColor: '#f8f9fa', fontFamily: 'sans-serif' }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: '#1a1a2e' }}>eredivisie.tv</div>
        </div>
      ),
      { ...size }
    )
  }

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
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 32, fontSize: 48, fontWeight: 800, color: '#1a1a2e' }}>
          <span>{match.homeTeam.name}</span>
          <span style={{ color: '#e01e36' }}>vs</span>
          <span>{match.awayTeam.name}</span>
        </div>
        {match.score && (
          <div style={{ fontSize: 64, fontWeight: 800, color: '#1a1a2e' }}>
            {match.score.home} - {match.score.away}
          </div>
        )}
        <div style={{ fontSize: 20, color: '#94a3b8' }}>eredivisie.tv</div>
      </div>
    ),
    { ...size }
  )
}

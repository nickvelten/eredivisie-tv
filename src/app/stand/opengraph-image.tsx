import { ImageResponse } from 'next/og'
import { fetchStandings } from '@/lib/espn-fetchers'

export const runtime = 'nodejs'
export const alt = 'Eredivisie Stand'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const standings = await fetchStandings()
  const top3 = standings.slice(0, 3)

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
        <div style={{ fontSize: 48, fontWeight: 800, color: '#1a1a2e' }}>
          Eredivisie Stand
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {top3.map((entry, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 700, color: '#1a1a2e' }}>
              <span style={{ color: '#e01e36' }}>{entry.position}.</span>
              <span>{entry.club.name}</span>
              <span style={{ color: '#64748b', fontWeight: 500 }}>({entry.points}pt)</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 20, color: '#94a3b8' }}>eredivisie.tv</div>
      </div>
    ),
    { ...size }
  )
}

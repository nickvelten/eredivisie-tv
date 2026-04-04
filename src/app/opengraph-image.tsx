import { ImageResponse } from 'next/og'

export const runtime = 'nodejs'
export const alt = 'Eredivisie.tv — Alle wedstrijden op TV'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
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
        }}
      >
        <div style={{ display: 'flex', fontSize: 72, fontWeight: 800, color: '#1a1a2e' }}>
          <span>eredivisie</span><span style={{ color: '#e01e36' }}>.tv</span>
        </div>
        <div style={{ fontSize: 28, color: '#64748b', marginTop: 16 }}>
          Alle Eredivisie wedstrijden op TV &amp; online
        </div>
      </div>
    ),
    { ...size }
  )
}

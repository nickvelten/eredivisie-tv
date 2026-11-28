import { ImageResponse } from 'next/og'
import { ACTIE } from '@/lib/winactie-config'

export const alt = 'Win een seizoenkaart van je club'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Simplified shirts in the colours of a few kits, so the card reads as "pick your club"
const SHIRTS = [
  ['#d6001c', '#ffffff'],
  ['#ffffff', '#d6001c'],
  ['#005ca9', '#ffffff'],
  ['#fcd116', '#111111'],
  ['#e2001a', '#e2001a'],
  ['#00a651', '#ffffff'],
]

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 72px',
          color: 'white',
          fontFamily: 'sans-serif',
          background: 'radial-gradient(70% 60% at 50% 120%, #e01e36 0%, rgba(224,30,54,0) 70%), linear-gradient(180deg, #0b1020 0%, #070a12 100%)',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>
          Seizoenkaart<span style={{ color: '#ff4d63' }}>winnen</span>.nl
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 44, fontWeight: 800, textTransform: 'uppercase', opacity: 0.8 }}>Win een</div>
          <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 0.9, letterSpacing: -4, textTransform: 'uppercase' }}>Seizoenkaart</div>
          <div style={{ display: 'flex', fontSize: 44, fontWeight: 800, textTransform: 'uppercase', marginTop: 8 }}>
            van <span style={{ color: '#ff4d63', marginLeft: 14 }}>jouw club</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', fontSize: 28, opacity: 0.85 }}>
            Gratis meedoen · t.w.v. max €{ACTIE.maxValue}
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            {SHIRTS.map(([body, sleeve], i) => (
              <svg key={i} width="58" height="58" viewBox="0 0 64 64">
                <path
                  d="M22 6 L12 9.5 L2.5 19 L9.5 29 L15 25.5 L15 59 L49 59 L49 25.5 L54.5 29 L61.5 19 L52 9.5 L42 6 C40 10 36.5 12 32 12 C27.5 12 24 10 22 6 Z"
                  fill={body}
                  stroke={sleeve === body ? 'rgba(255,255,255,0.6)' : sleeve}
                  strokeWidth="3"
                />
              </svg>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  )
}

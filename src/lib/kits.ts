/**
 * Home kits, so clubs with the same main colour still look different (PSV's
 * stripes, Feyenoord's halves, Ajax's band). Keyed by club slug; clubs that
 * are missing fall back to their ESPN colour as a plain shirt.
 */
type Kit =
  | { pattern: 'solid'; colors: [string] }
  | { pattern: 'stripes'; colors: string[] } // vertical stripes, colours repeat
  | { pattern: 'halves'; colors: [string, string] } // left | right
  | { pattern: 'band'; colors: [string, string] } // body, central band
  | { pattern: 'sleeves'; colors: [string, string] } // body, sleeves

const RED = '#d6001c'
const WHITE = '#ffffff'

export const KITS: Record<string, Kit> = {
  'ado-den-haag': { pattern: 'halves', colors: ['#00843d', '#ffd200'] },
  ajax: { pattern: 'band', colors: [WHITE, RED] },
  az: { pattern: 'solid', colors: ['#db0021'] },
  cambuur: { pattern: 'sleeves', colors: ['#ffd200', '#0047ab'] },
  excelsior: { pattern: 'stripes', colors: [RED, '#111111'] },
  'fc-groningen': { pattern: 'sleeves', colors: ['#00a651', WHITE] },
  'fc-twente': { pattern: 'solid', colors: ['#e2001a'] },
  'fc-utrecht': { pattern: 'solid', colors: ['#e30613'] },
  feyenoord: { pattern: 'halves', colors: [RED, WHITE] },
  fortuna: { pattern: 'sleeves', colors: ['#fcd116', '#00843d'] },
  'go-ahead-eagles': { pattern: 'halves', colors: [RED, '#fcd116'] },
  heerenveen: { pattern: 'stripes', colors: ['#005ca9', WHITE] },
  heracles: { pattern: 'stripes', colors: ['#111111', WHITE] },
  nac: { pattern: 'sleeves', colors: ['#fcd116', '#111111'] },
  nec: { pattern: 'stripes', colors: [RED, '#00a651', '#111111'] },
  'pec-zwolle': { pattern: 'sleeves', colors: ['#0055a4', WHITE] },
  psv: { pattern: 'stripes', colors: [RED, WHITE] },
  sparta: { pattern: 'stripes', colors: [RED, WHITE] },
  telstar: { pattern: 'sleeves', colors: [WHITE, '#003da5'] },
  volendam: { pattern: 'solid', colors: ['#f37021'] },
  'willem-ii': { pattern: 'stripes', colors: [RED, WHITE, '#003b8e'] },
}

/** CSS background for a kit, drawn left to right across the shirt. */
export function kitBackground(slug: string, fallback?: string): string {
  const kit = KITS[slug]
  if (!kit) return fallback ? `#${fallback.replace('#', '')}` : 'var(--accent)'
  const [a, b] = kit.colors
  switch (kit.pattern) {
    case 'solid':
      return a
    case 'halves':
      return `linear-gradient(90deg, ${a} 50%, ${b} 50%)`
    case 'band':
      return `linear-gradient(90deg, ${a} 37%, ${b} 37% 63%, ${a} 63%)`
    case 'sleeves':
      return `linear-gradient(90deg, ${b} 24%, ${a} 24% 76%, ${b} 76%)`
    case 'stripes': {
      // Seven bands across the body so the pattern reads even at 18px
      const n = 7
      const stops = Array.from({ length: n }, (_, i) => {
        const c = kit.colors[i % kit.colors.length]
        return `${c} ${((i / n) * 100).toFixed(1)}% ${(((i + 1) / n) * 100).toFixed(1)}%`
      })
      return `linear-gradient(90deg, ${stops.join(', ')})`
    }
  }
}

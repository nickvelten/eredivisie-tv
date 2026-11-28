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

export type KitBand = { color: string; from: number; to: number }

/** A kit as vertical colour bands from left to right, in percent of the shirt width. */
export function kitBands(slug: string, fallback?: string): KitBand[] {
  const kit = KITS[slug]
  if (!kit) return [{ color: fallback ? `#${fallback.replace('#', '')}` : '#c8102e', from: 0, to: 100 }]
  const [a, b] = kit.colors
  switch (kit.pattern) {
    case 'solid':
      return [{ color: a, from: 0, to: 100 }]
    case 'halves':
      return [
        { color: a, from: 0, to: 50 },
        { color: b, from: 50, to: 100 },
      ]
    case 'band':
      return [
        { color: a, from: 0, to: 39 },
        { color: b, from: 39, to: 61 },
        { color: a, from: 61, to: 100 },
      ]
    case 'sleeves':
      return [
        { color: b, from: 0, to: 25 },
        { color: a, from: 25, to: 75 },
        { color: b, from: 75, to: 100 },
      ]
    case 'stripes': {
      // Stripes only on the body (25-75%); sleeves take the first colour.
      // Five stripes keep the pattern readable at 18px.
      const n = 5
      const w = 50 / n
      return [
        { color: a, from: 0, to: 25 },
        ...Array.from({ length: n }, (_, i) => ({ color: kit.colors[i % kit.colors.length], from: 25 + i * w, to: 25 + (i + 1) * w })),
        { color: a, from: 75, to: 100 },
      ]
    }
  }
}

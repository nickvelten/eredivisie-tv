/**
 * Channel numbers per provider, checked 15 dec 2026 against voetbaloptv.com,
 * waaroptv.nl and streamwijzer.nl (no reliable source for CANAL+ yet). They
 * can differ per region or receiver, the pages say so.
 */
export const CHANNELS = [
  { slug: 'espn-1', name: 'ESPN 1', blurb: 'het hoofdkanaal van ESPN, met de grootste wedstrijd van elk tijdslot', numbers: { Ziggo: '18 (ook 421)', KPN: '14', Odido: '150' } },
  { slug: 'espn-2', name: 'ESPN 2', blurb: 'het tweede kanaal, voor de tweede wedstrijd van een tijdslot', numbers: { Ziggo: '422', KPN: '222', Odido: '151' } },
  { slug: 'espn-3', name: 'ESPN 3', blurb: 'het derde kanaal, ingezet als er drie wedstrijden tegelijk zijn', numbers: { Ziggo: '423', KPN: '223', Odido: '152' } },
  { slug: 'espn-4', name: 'ESPN 4', blurb: 'het vierde kanaal, voor de overige wedstrijden op drukke speeldagen', numbers: { Ziggo: '424', KPN: '224', Odido: '153' } },
] as const

export const NUMBERS_CHECKED = 'december 2026'

/** "Ziggo 18 · KPN 14 · Odido 150" for a channel name like "ESPN 1". */
export function channelNumbersLine(name: string): string | undefined {
  const c = CHANNELS.find((ch) => ch.name === name)
  if (!c) return undefined
  return Object.entries(c.numbers).map(([p, n]) => `${p} ${n.replace(/ \(ook \d+\)/, '')}`).join(' · ')
}

export type Channel = (typeof CHANNELS)[number]

export function findChannel(slug: string): Channel | undefined {
  return CHANNELS.find((c) => c.slug === slug)
}

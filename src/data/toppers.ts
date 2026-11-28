/** Named Eredivisie rivalries. A page shows every meeting between any two of its clubs. */
export type Topper = {
  slug: string
  name: string
  /** Club slugs as used in /club/... */
  clubs: string[]
  intro: string
}

export const TOPPERS: Topper[] = [
  {
    slug: 'klassieker',
    name: 'De Klassieker',
    clubs: ['ajax', 'feyenoord'],
    intro: 'Ajax tegen Feyenoord, Amsterdam tegen Rotterdam: de grootste wedstrijd van het Nederlandse voetbal. Hij staat elk seizoen twee keer op het programma, meestal op zondag op ESPN 1.',
  },
  {
    slug: 'de-topper',
    name: 'De Topper',
    clubs: ['ajax', 'psv'],
    intro: 'Ajax tegen PSV is het duel tussen de twee clubs met de meeste landstitels. Vaak beslissend in de titelstrijd.',
  },
  {
    slug: 'feyenoord-psv',
    name: 'Feyenoord – PSV',
    clubs: ['feyenoord', 'psv'],
    intro: 'Feyenoord tegen PSV maakt samen met de Klassieker en De Topper het rijtje van de drie grote clubs compleet.',
  },
  {
    slug: 'derby-van-het-noorden',
    name: 'Derby van het Noorden',
    clubs: ['fc-groningen', 'heerenveen'],
    intro: 'FC Groningen tegen sc Heerenveen: Stad tegen Friesland, een van de felste derby’s van Nederland.',
  },
  {
    slug: 'friese-derby',
    name: 'Friese derby',
    clubs: ['heerenveen', 'cambuur'],
    intro: 'sc Heerenveen tegen SC Cambuur: de strijd om Friesland, alleen als beide clubs in de Eredivisie spelen.',
  },
  {
    slug: 'rotterdamse-derby',
    name: 'Rotterdamse derby',
    clubs: ['feyenoord', 'sparta', 'excelsior'],
    intro: 'Feyenoord, Sparta en Excelsior: drie Rotterdamse clubs in één competitie, dus meerdere stadsderby’s per seizoen.',
  },
  {
    slug: 'brabantse-derby',
    name: 'Brabantse derby',
    clubs: ['psv', 'willem-ii'],
    intro: 'PSV tegen Willem II: Eindhoven tegen Tilburg in de strijd om Brabant.',
  },
  {
    slug: 'noord-hollandse-derby',
    name: 'Noord-Hollandse derby',
    clubs: ['ajax', 'az', 'telstar'],
    intro: 'Ajax, AZ en Telstar: de derby’s van Noord-Holland, met Ajax – AZ als de grootste.',
  },
  {
    slug: 'overijsselse-derby',
    name: 'Overijsselse derby',
    clubs: ['fc-twente', 'go-ahead-eagles', 'pec-zwolle'],
    intro: 'FC Twente, Go Ahead Eagles en PEC Zwolle: Enschede, Deventer en Zwolle in de strijd om Overijssel.',
  },
]

export function findTopper(slug: string): Topper | undefined {
  return TOPPERS.find((t) => t.slug === slug)
}

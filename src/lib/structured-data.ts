import { Match, Player, StandingEntry, TopScorer } from '@/data/types'

export const SITE_URL = 'https://eredivisie.tv'

export function matchUrl(match: Match): string {
  return `${SITE_URL}/wedstrijd/${match.slug}`
}

export function organizationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'Eredivisie.tv',
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
    email: 'hey@nickvelten.nl',
    description: 'Onafhankelijke tv-gids voor de Eredivisie: wedstrijden, zenders, uitslagen en stand.',
  }
}

export function websiteStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'Eredivisie.tv',
    url: SITE_URL,
    description:
      'Welke Eredivisie-wedstrijd is vandaag op TV en op welke zender? Programma, uitslagen, stand, topscorers en spelers.',
    inLanguage: 'nl-NL',
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/zoeken?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

const EVENT_STATUS: Record<Match['status'], string> = {
  scheduled: 'https://schema.org/EventScheduled',
  live: 'https://schema.org/EventScheduled',
  finished: 'https://schema.org/EventCompleted',
  postponed: 'https://schema.org/EventPostponed',
}

/** schema.org SportsEvent plus a BroadcastEvent for the ESPN channel. */
export function matchStructuredData(match: Match) {
  const id = `${matchUrl(match)}#event`
  const tv = match.broadcasts.find((b) => b.type === 'tv')
  const name = `${match.homeTeam.name} – ${match.awayTeam.name}`
  // Matches last about two hours including half-time
  const endDate = new Date(new Date(match.date).getTime() + 115 * 60_000).toISOString()

  const event: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    '@id': id,
    name,
    description:
      match.status === 'finished' && match.score
        ? `Eredivisie: ${name} eindigde in ${match.score.home}-${match.score.away}.`
        : `Eredivisie: ${name}, live op ${tv?.name ?? 'ESPN'}.`,
    url: matchUrl(match),
    startDate: match.date,
    endDate,
    sport: 'Soccer',
    eventStatus: EVENT_STATUS[match.status],
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    homeTeam: { '@type': 'SportsTeam', name: match.homeTeam.name, logo: match.homeTeam.logo, url: `${SITE_URL}/club/${match.homeTeam.slug}` },
    awayTeam: { '@type': 'SportsTeam', name: match.awayTeam.name, logo: match.awayTeam.logo, url: `${SITE_URL}/club/${match.awayTeam.slug}` },
    competitor: [
      { '@type': 'SportsTeam', name: match.homeTeam.name },
      { '@type': 'SportsTeam', name: match.awayTeam.name },
    ],
    image: [match.homeTeam.logo, match.awayTeam.logo],
    organizer: { '@type': 'SportsOrganization', name: 'Eredivisie', url: 'https://eredivisie.nl' },
    location: {
      '@type': 'Place',
      name: match.venue ?? 'Eredivisie',
      address: { '@type': 'PostalAddress', addressLocality: match.city ?? match.homeTeam.name, addressCountry: 'NL' },
    },
  }

  if (match.status !== 'scheduled' && match.score) {
    event.homeTeam = { ...(event.homeTeam as object), result: match.score.home }
    event.awayTeam = { ...(event.awayTeam as object), result: match.score.away }
  }

  if (match.status === 'finished') return [event]

  const broadcast = {
    '@context': 'https://schema.org',
    '@type': 'BroadcastEvent',
    name: `${name} op ${tv?.name ?? 'ESPN'}`,
    isLiveBroadcast: true,
    startDate: match.date,
    endDate,
    broadcastOfEvent: { '@id': id },
    videoFormat: 'HD',
    inLanguage: 'nl',
    publishedOn: {
      '@type': 'BroadcastService',
      name: tv?.name ?? 'ESPN',
      broadcaster: { '@type': 'Organization', name: 'ESPN Nederland', url: 'https://www.espn.nl' },
    },
  }

  return [event, broadcast]
}

export type FaqItem = { question: string; answer: string }

export function faqStructuredData(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

export function playerStructuredData(player: Player, english?: { url: string; clubUrl: string; nationality?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: player.name,
    givenName: player.firstName,
    familyName: player.lastName,
    url: english?.url ?? `${SITE_URL}/speler/${player.slug}`,
    birthDate: player.dateOfBirth?.slice(0, 10),
    nationality: (english ? english.nationality : player.nationality) ? { '@type': 'Country', name: english ? english.nationality : player.nationality } : undefined,
    height: player.heightCm ? { '@type': 'QuantitativeValue', value: player.heightCm, unitCode: 'CMT' } : undefined,
    jobTitle: english ? 'Professional footballer' : 'Profvoetballer',
    affiliation: { '@type': 'SportsTeam', name: player.club.name, url: english?.clubUrl ?? `${SITE_URL}/club/${player.club.slug}` },
  }
}

/** The table as an ItemList of SportsTeams, in order (stand pages). */
export function standingsStructuredData(standings: StandingEntry[], name: string, url: string, updated?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url,
    ...(updated ? { dateModified: updated } : {}),
    numberOfItems: standings.length,
    itemListElement: standings.map((s) => ({
      '@type': 'ListItem',
      position: s.position,
      item: { '@type': 'SportsTeam', name: s.club.name, url: `${SITE_URL}/club/${s.club.slug}`, sport: 'Soccer', logo: s.club.logo },
    })),
  }
}

/** Top scorers as an ItemList of Persons, linked to their player page when there is one. */
export function scorersStructuredData(scorers: TopScorer[], slugs: Record<string, string>, url: string, updated?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Topscorers Eredivisie',
    url,
    ...(updated ? { dateModified: updated } : {}),
    itemListElement: scorers.slice(0, 20).map((s, i) => {
      const slug = s.playerId ? slugs[s.playerId] : undefined
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Person',
          name: s.name,
          ...(slug ? { url: `${SITE_URL}/speler/${slug}` } : {}),
          ...(s.club ? { memberOf: { '@type': 'SportsTeam', name: s.club.name } } : {}),
        },
      }
    }),
  }
}

/** ISO date of the most recent finished match: when the table and scorers last changed. */
export function lastResultDate(matches: Match[]): string | undefined {
  return matches.filter((m) => m.status === 'finished').map((m) => m.date).sort().at(-1)
}

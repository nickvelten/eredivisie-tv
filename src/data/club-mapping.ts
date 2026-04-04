// Maps ESPN team IDs to URL slugs for club pages
// Updated for 2025/26 Eredivisie season
export const espnIdToSlug: Record<string, string> = {
  '139': 'ajax',
  '140': 'az',
  '141': 'nac',
  '142': 'feyenoord',
  '143': 'fortuna',
  '145': 'groningen',
  '146': 'heerenveen',
  '147': 'nec',
  '148': 'psv',
  '151': 'sparta',
  '152': 'twente',
  '153': 'utrecht',
  '2565': 'pec',
  '2566': 'excelsior',
  '2727': 'volendam',
  '3706': 'goahead',
  '3708': 'heracles',
  '3735': 'telstar',
}

export const slugToEspnId: Record<string, string> = Object.fromEntries(
  Object.entries(espnIdToSlug).map(([k, v]) => [v, k])
)

// Human-readable names for slugs (used in metadata)
export const slugToDisplayName: Record<string, string> = {
  ajax: 'Ajax',
  az: 'AZ',
  nac: 'NAC Breda',
  feyenoord: 'Feyenoord',
  fortuna: 'Fortuna Sittard',
  groningen: 'FC Groningen',
  heerenveen: 'sc Heerenveen',
  nec: 'NEC',
  psv: 'PSV',
  sparta: 'Sparta Rotterdam',
  twente: 'FC Twente',
  utrecht: 'FC Utrecht',
  pec: 'PEC Zwolle',
  excelsior: 'Excelsior',
  volendam: 'FC Volendam',
  goahead: 'Go Ahead Eagles',
  heracles: 'Heracles Almelo',
  telstar: 'Telstar',
}

export function enrichClubWithSlug(club: { id: string; name: string; shortName: string; logo: string }): { id: string; slug?: string; name: string; shortName: string; logo: string } {
  return {
    ...club,
    slug: espnIdToSlug[club.id],
  }
}

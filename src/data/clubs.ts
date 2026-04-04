import { Club } from './types'

// Static club data — used for fallback/reference
// Live data comes from ESPN API; this maps known slugs
export const clubs: Record<string, Club> = {
  ajax: { id: '139', slug: 'ajax', name: 'Ajax', shortName: 'AJA', logo: '/clubs/ajax.png' },
  feyenoord: { id: '142', slug: 'feyenoord', name: 'Feyenoord', shortName: 'FEY', logo: '/clubs/feyenoord.png' },
  psv: { id: '148', slug: 'psv', name: 'PSV', shortName: 'PSV', logo: '/clubs/psv.png' },
  az: { id: '140', slug: 'az', name: 'AZ', shortName: 'AZ', logo: '/clubs/az.png' },
  twente: { id: '152', slug: 'twente', name: 'FC Twente', shortName: 'TWE', logo: '/clubs/twente.png' },
  utrecht: { id: '153', slug: 'utrecht', name: 'FC Utrecht', shortName: 'UTR', logo: '/clubs/utrecht.png' },
  groningen: { id: '145', slug: 'groningen', name: 'FC Groningen', shortName: 'GRO', logo: '/clubs/groningen.png' },
  heerenveen: { id: '146', slug: 'heerenveen', name: 'sc Heerenveen', shortName: 'HEE', logo: '/clubs/heerenveen.png' },
  sparta: { id: '151', slug: 'sparta', name: 'Sparta Rotterdam', shortName: 'SPA', logo: '/clubs/sparta.png' },
  nac: { id: '141', slug: 'nac', name: 'NAC Breda', shortName: 'NAC', logo: '/clubs/nac.png' },
  nec: { id: '147', slug: 'nec', name: 'NEC', shortName: 'NEC', logo: '/clubs/nec.png' },
  goahead: { id: '3706', slug: 'goahead', name: 'Go Ahead Eagles', shortName: 'GAE', logo: '/clubs/goahead.png' },
  heracles: { id: '3708', slug: 'heracles', name: 'Heracles Almelo', shortName: 'HER', logo: '/clubs/heracles.png' },
  fortuna: { id: '143', slug: 'fortuna', name: 'Fortuna Sittard', shortName: 'FOR', logo: '/clubs/fortuna.png' },
  pec: { id: '2565', slug: 'pec', name: 'PEC Zwolle', shortName: 'PEC', logo: '/clubs/pec.png' },
  excelsior: { id: '2566', slug: 'excelsior', name: 'Excelsior', shortName: 'EXC', logo: '/clubs/excelsior.png' },
  volendam: { id: '2727', slug: 'volendam', name: 'FC Volendam', shortName: 'VOL', logo: '/clubs/volendam.png' },
  telstar: { id: '3735', slug: 'telstar', name: 'Telstar', shortName: 'TEL', logo: '/clubs/telstar.png' },
}

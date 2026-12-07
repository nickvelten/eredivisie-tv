import type { Metadata } from 'next'
import { CompetitionView } from '@/components/CompetitionPage'
import { fetchCompetition, fetchEredivisieData } from '@/lib/espn'
import { SITE_URL } from '@/lib/structured-data'
import { OG_DEFAULT_IMAGES } from '@/lib/og'

export const revalidate = 300

const title = 'Vrouwen Eredivisie op TV: programma, zender en stand | Eredivisie.tv'
const description =
  'Alle wedstrijden in de Vrouwen Eredivisie (Eurojackpot Vrouwen Eredivisie) met aftraptijd en zender, plus de actuele stand en de laatste uitslagen.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/vrouwen-eredivisie` },
  openGraph: { title, description, url: `${SITE_URL}/vrouwen-eredivisie`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
}

export default async function Page() {
  const [data, competition] = await Promise.all([fetchEredivisieData(), fetchCompetition('ned.w.1')])
  return (
    <CompetitionView
      data={data}
      competition={competition}
      path="/vrouwen-eredivisie"
      intro="De Vrouwen Eredivisie, onder sponsornaam Eurojackpot Vrouwen Eredivisie, is de hoogste competitie in het Nederlandse vrouwenvoetbal. De wedstrijden zijn live bij ESPN. Hier zie je het programma, de laatste uitslagen en de stand."
    />
  )
}

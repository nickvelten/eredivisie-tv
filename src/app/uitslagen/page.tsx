import type { Metadata } from 'next'
import { fetchEredivisieData } from '@/lib/espn'
import { Results } from '@/components/Results'
import { Breadcrumb } from '@/components/Breadcrumb'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Uitslagen — Eredivisie resultaten per speelronde',
  description: 'Alle Eredivisie uitslagen per speelronde. Bekijk de resultaten van alle wedstrijden.',
  alternates: { canonical: 'https://eredivisie.tv/uitslagen' },
}

export default async function UitslagenPage() {
  const { matchweeks } = await fetchEredivisieData()

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-4 pt-8">
        <Breadcrumb items={[{ label: 'Uitslagen' }]} />
      </div>
      <Results matchweeks={matchweeks} />
    </main>
  )
}

import type { Metadata } from 'next'
import { fetchEredivisieData } from '@/lib/espn'
import { MatchSchedule } from '@/components/MatchSchedule'
import { LiveScoreProvider } from '@/components/LiveScoreProvider'
import { Breadcrumb } from '@/components/Breadcrumb'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Programma — Eredivisie wedstrijden per speelronde',
  description: 'Bekijk het volledige Eredivisie programma per speelronde. Alle wedstrijden met tijden, TV-kanalen en live scores.',
  alternates: { canonical: 'https://eredivisie.tv/programma' },
}

export default async function ProgrammaPage() {
  const { matchweeks, allMatches } = await fetchEredivisieData()
  const hasLive = allMatches.some((m) => m.status === 'live')

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-4 pt-8">
        <Breadcrumb items={[{ label: 'Programma' }]} />
      </div>
      <LiveScoreProvider hasLiveMatches={hasLive}>
        <MatchSchedule matchweeks={matchweeks} />
      </LiveScoreProvider>
    </main>
  )
}

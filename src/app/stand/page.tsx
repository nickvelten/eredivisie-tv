import type { Metadata } from 'next'
import { fetchStandings } from '@/lib/espn-fetchers'
import { Standings } from '@/components/Standings'
import { Breadcrumb } from '@/components/Breadcrumb'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Eredivisie Stand 2025/26 — Actuele ranglijst',
  description: 'De actuele Eredivisie stand met alle 18 clubs. Punten, doelsaldo, gewonnen, gelijk en verloren wedstrijden.',
  alternates: { canonical: 'https://eredivisie.tv/stand' },
}

export default async function StandPage() {
  const standings = await fetchStandings()

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-4 pt-8">
        <Breadcrumb items={[{ label: 'Stand' }]} />
      </div>
      <Standings standings={standings} />
    </main>
  )
}

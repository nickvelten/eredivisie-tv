import type { Metadata } from 'next'
import { fetchLeaders } from '@/lib/espn-fetchers'
import { TopScorers } from '@/components/TopScorers'
import { Breadcrumb } from '@/components/Breadcrumb'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Topscorers — Eredivisie doelpuntenmakers & assists',
  description: 'De topscorers en assistgevers van de Eredivisie. Bekijk wie de meeste doelpunten en assists heeft.',
  alternates: { canonical: 'https://eredivisie.tv/topscorers' },
}

export default async function TopscorersPage() {
  const { topScorers, topAssisters } = await fetchLeaders()

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-4 pt-8">
        <Breadcrumb items={[{ label: 'Topscorers' }]} />
      </div>
      <TopScorers topScorers={topScorers} topAssisters={topAssisters} />
    </main>
  )
}

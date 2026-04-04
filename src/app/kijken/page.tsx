import type { Metadata } from 'next'
import { Providers } from '@/components/Providers'
import { ComparisonTable } from '@/components/ComparisonTable'
import { FAQ } from '@/components/FAQ'
import { Breadcrumb } from '@/components/Breadcrumb'

export const metadata: Metadata = {
  title: 'Waar kijk je de Eredivisie? — Providers & prijzen',
  description: 'Vergelijk alle TV-providers voor de Eredivisie. ESPN prijzen, kanalen en streaming opties bij Ziggo, KPN, Odido, Canal Digitaal en ESPN.nl.',
  alternates: { canonical: 'https://eredivisie.tv/kijken' },
}

export default function KijkenPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-4 pt-8">
        <Breadcrumb items={[{ label: 'Kijken' }]} />
      </div>

      <Providers />

      <section className="mx-auto w-full max-w-5xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-extrabold text-foreground">Vergelijk providers</h2>
        <ComparisonTable />
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-extrabold text-foreground">Veelgestelde vragen</h2>
        <FAQ />
      </section>
    </main>
  )
}

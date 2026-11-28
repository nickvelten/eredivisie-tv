import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EnShell } from '@/components/en/EnShell'
import { EnTable } from '@/components/en/EnTable'
import { EN_TABLE_TABS, EnTabs } from '@/components/en/EnTabs'
import { fetchEredivisieData } from '@/lib/espn'
import { enMetadata } from '@/lib/i18n'
import { computeTable, TableScope } from '@/lib/table'

type Params = { params: Promise<{ variant: string }> }

export const revalidate = 300
export const dynamicParams = false

const VARIANTS: Record<string, { nl: string; title: string; h1: string; intro: string; description: string; scope: TableScope; lastN?: number }> = {
  home: {
    nl: '/stand/thuis',
    title: 'Eredivisie home table: who is strongest at home?',
    h1: 'Eredivisie home table',
    intro: 'The table based on home matches only.',
    description: 'The Eredivisie table based on home matches only: points, goal difference and form of every club at its own ground.',
    scope: 'home',
  },
  away: {
    nl: '/stand/uit',
    title: 'Eredivisie away table: which club takes most points on the road?',
    h1: 'Eredivisie away table',
    intro: 'The table based on away matches only.',
    description: 'The Eredivisie table based on away matches only: points, goal difference and form of every club on the road.',
    scope: 'away',
  },
  form: {
    nl: '/stand/vorm',
    title: 'Eredivisie form table: standings over the last 5 matches',
    h1: 'Eredivisie form table',
    intro: 'The table over each club’s last five matches. Who is in form, and who is in a slump?',
    description: 'The Eredivisie form table: the standings over the last five matches of every club.',
    scope: 'all',
    lastN: 5,
  },
}

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { variant } = await params
  const v = VARIANTS[variant]
  if (!v) return {}
  return enMetadata({ title: `${v.title} | Eredivisie.tv`, description: v.description, enPath: `/en/table/${variant}`, nlPath: v.nl })
}

export default async function EnTableVariant({ params }: Params) {
  const { variant } = await params
  const v = VARIANTS[variant]
  if (!v) notFound()
  const data = await fetchEredivisieData()
  const table = computeTable(data.allMatches, data.clubs, { scope: v.scope, lastN: v.lastN })
  const top = table[0]
  const href = `/en/table/${variant}`

  return (
    <EnShell nlHref={v.nl} active="/en/table">
      <EnTabs tabs={EN_TABLE_TABS} active={href} label="Tables" />
      <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">{v.h1}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {v.intro}
        {top && top.played > 0 && (
          <>
            {' '}
            <Link href={`/en/club/${top.club.slug}`} className="font-semibold text-accent hover:underline">{top.club.name}</Link> top it with {top.points} points from {top.played} matches.
          </>
        )}{' '}
        See also the <Link href="/en/table" className="font-semibold text-accent hover:underline">official table</Link>.
      </p>
      <div className="pt-6">
        <EnTable standings={table} />
      </div>
    </EnShell>
  )
}

import Link from 'next/link'
import { EnShell } from './EnShell'
import { EnMatchList } from './EnMatchList'
import { EN_DAY_TABS, EnTabs } from './EnTabs'
import { fetchEredivisieData } from '@/lib/espn'
import { formatAmsTime, formatEnglishDate, plural } from '@/lib/i18n'
import { amsterdamDate } from '@/lib/utils'

/**
 * Today / tomorrow / this weekend: the matches on the given Amsterdam days,
 * or a pointer to the next match when there are none.
 */
export async function EnDayPage({ days, title, when, enPath, nlPath }: { days: string[]; title: string; when: string; enPath: string; nlPath: string }) {
  const data = await fetchEredivisieData()
  const matches = data.allMatches.filter((m) => days.includes(amsterdamDate(m.date))).sort((a, b) => a.date.localeCompare(b.date))
  const next = data.allMatches.filter((m) => m.status === 'scheduled' && amsterdamDate(m.date) > days[days.length - 1]).sort((a, b) => a.date.localeCompare(b.date))[0]
  const rounds = [...new Set(matches.map((m) => m.round).filter(Boolean))]

  return (
    <EnShell nlHref={nlPath} active={enPath === '/en/today' ? '/en/today' : undefined}>
      <EnTabs tabs={EN_DAY_TABS} active={enPath} label="Day" />
      <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {matches.length > 0
          ? `${plural(matches.length, 'Eredivisie match', 'Eredivisie matches')} ${when}${rounds.length === 1 ? `, matchday ${rounds[0]}` : ''}. Every match is live on ESPN in the Netherlands; times are Amsterdam time, with your own time next to it when it differs.`
          : next
            ? `No Eredivisie ${when}. The next match is ${next.homeTeam.name} vs ${next.awayTeam.name} on ${formatEnglishDate(next.date)} at ${formatAmsTime(next.date)} (Amsterdam).`
            : `No Eredivisie ${when}.`}{' '}
        {rounds.length === 1 && (
          <Link href={`/en/matchday/${rounds[0]}`} className="font-semibold text-accent hover:underline">Full matchday</Link>
        )}
      </p>
      <div className="pt-6">
        <EnMatchList matches={matches.length > 0 ? matches : next ? [next] : []} />
      </div>
      <section className="pt-10">
        <h2 className="mb-2 text-2xl font-extrabold leading-tight text-foreground">Where to watch</h2>
        <p className="max-w-2xl text-sm text-muted">
          In the Netherlands every Eredivisie match is on ESPN 1 to 4, through TV providers such as Ziggo, KPN, Odido and Canal Digitaal, and online in the ESPN Watch app. The channel per match is our expectation until ESPN confirms it.
          Outside the Netherlands, rights differ per country; check your local sports broadcaster.
        </p>
      </section>
    </EnShell>
  )
}

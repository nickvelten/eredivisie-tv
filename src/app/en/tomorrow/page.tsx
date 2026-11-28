import type { Metadata } from 'next'
import { EnDayPage } from '@/components/en/EnDayPage'
import { enMetadata } from '@/lib/i18n'
import { amsterdamDayFromToday } from '@/lib/utils'

export const revalidate = 300

export const metadata: Metadata = enMetadata({
  title: 'Eredivisie on TV tomorrow: matches, kickoff times and channels | Eredivisie.tv',
  description: 'Which Eredivisie matches are on TV tomorrow? Kickoff times in Amsterdam and your own time zone, and the ESPN channel for every match.',
  enPath: '/en/tomorrow',
  nlPath: '/eredivisie-op-tv-morgen',
})

export default function Page() {
  return <EnDayPage days={[amsterdamDayFromToday(1)]} title="Eredivisie on TV tomorrow" when="tomorrow" enPath="/en/tomorrow" nlPath="/eredivisie-op-tv-morgen" />
}

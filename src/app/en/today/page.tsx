import type { Metadata } from 'next'
import { EnDayPage } from '@/components/en/EnDayPage'
import { enMetadata } from '@/lib/i18n'
import { amsterdamDayFromToday } from '@/lib/utils'

export const revalidate = 300

export const metadata: Metadata = enMetadata({
  title: 'Eredivisie on TV today: matches, kickoff times and channels | Eredivisie.tv',
  description: 'Which Eredivisie matches are on TV today? Kickoff times in Amsterdam and your own time zone, and the ESPN channel for every match.',
  enPath: '/en/today',
  nlPath: '/eredivisie-op-tv-vandaag',
})

export default function Page() {
  return <EnDayPage days={[amsterdamDayFromToday(0)]} title="Eredivisie on TV today" when="today" enPath="/en/today" nlPath="/eredivisie-op-tv-vandaag" />
}

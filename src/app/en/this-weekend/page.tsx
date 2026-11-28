import type { Metadata } from 'next'
import { EnDayPage } from '@/components/en/EnDayPage'
import { enMetadata } from '@/lib/i18n'
import { weekendDays } from '@/lib/utils'

export const revalidate = 300

export const metadata: Metadata = enMetadata({
  title: 'Eredivisie this weekend: all matches, kickoff times and channels | Eredivisie.tv',
  description: 'All Eredivisie matches this weekend, Friday to Sunday, with kickoff times in Amsterdam and your own time zone and the ESPN channel per match.',
  enPath: '/en/this-weekend',
  nlPath: '/eredivisie-dit-weekend',
})

export default function Page() {
  return <EnDayPage days={weekendDays()} title="Eredivisie this weekend" when="this weekend" enPath="/en/this-weekend" nlPath="/eredivisie-dit-weekend" />
}

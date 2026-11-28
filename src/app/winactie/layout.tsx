import type { Metadata } from 'next'
import { WINACTIE_URL } from '@/lib/winactie-config'

export const metadata: Metadata = {
  metadataBase: new URL(WINACTIE_URL),
  openGraph: { siteName: 'Seizoenkaartwinnen.nl', locale: 'nl_NL', type: 'website' },
}

export default function WinactieLayout({ children }: { children: React.ReactNode }) {
  return children
}

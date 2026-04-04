import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
import { FavoriteClubProvider } from '@/components/FavoriteClubProvider'
import { BackToTop } from '@/components/BackToTop'
import { Header } from '@/components/Header'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  metadataBase: new URL('https://eredivisie.tv'),
  title: {
    default: 'Eredivisie.tv — Wedstrijden & TV Gids | Eredivisie op TV',
    template: '%s | Eredivisie.tv',
  },
  description:
    'Bekijk alle Eredivisie wedstrijden en ontdek waar je ze live kunt zien op TV en online. Compleet programma, uitslagen, stand en TV gids voor de Nederlandse Eredivisie.',
  keywords:
    'eredivisie, eredivisie tv, eredivisie op tv, voetbal op tv, eredivisie programma, eredivisie stand, eredivisie uitslagen, espn eredivisie, eredivisie live, eredivisie kijken',
  openGraph: {
    title: 'Eredivisie.tv — Wedstrijden & TV Gids',
    description:
      'Alle Eredivisie wedstrijden, uitslagen, stand en waar je ze kunt kijken op TV en online.',
    type: 'website',
    locale: 'nl_NL',
    url: 'https://eredivisie.tv',
    siteName: 'Eredivisie.tv',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eredivisie.tv — Wedstrijden & TV Gids',
    description: 'Alle Eredivisie wedstrijden en waar je ze kunt kijken op TV en online.',
  },
  alternates: {
    canonical: 'https://eredivisie.tv',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="nl" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background">
        <FavoriteClubProvider>
          <Header />
          {children}
          <footer className="border-t border-black/5 bg-white py-8">
            <div className="mx-auto max-w-5xl px-4 text-center">
              <p className="text-sm font-medium text-muted mb-1">eredivisie.tv</p>
              <p className="text-xs text-muted-light">Niet officieel gelieerd aan de Eredivisie</p>
            </div>
          </footer>
          <BackToTop />
        </FavoriteClubProvider>
      </body>
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
    </html>
  )
}

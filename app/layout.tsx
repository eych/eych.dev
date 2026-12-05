import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { ReactNode } from 'react'

import { site } from '@/lib/site'

import './globals.css'

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s — ${site.domain}`,
  },
  description: site.description,
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': site.links.rss,
    },
  },
  openGraph: {
    title: site.title,
    description: site.description,
    url: site.url,
    siteName: site.domain,
    locale: 'en_GB',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    creator: `@${site.handle}`,
    title: site.title,
    description: site.description,
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen antialiased">
        <div className="mx-auto flex min-h-screen max-w-[640px] flex-col px-6 py-12 sm:py-16">
          <main className="flex-1">{children}</main>
          <footer className="mt-20 flex items-center justify-between border-t border-hairline pt-6 font-mono text-xs text-muted">
            <span>{site.domain}</span>
            <a href={site.links.rss} className="transition-colors hover:text-ink">
              rss
            </a>
          </footer>
        </div>
        <Analytics />
      </body>
    </html>
  )
}

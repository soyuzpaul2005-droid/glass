import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import type { ReactNode } from 'react'
import { about, publicUrl, siteUrl } from '@/server/site'
import { Footer } from '@/site/Footer'
import { Header } from '@/site/Header'
import { SmoothScroll } from '@/site/SmoothScroll'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Glass: React components made of glass', template: '%s | Glass' },
  description: about,
  openGraph: { type: 'website', siteName: 'Glass', url: publicUrl && './' },
  twitter: { card: 'summary_large_image' },
  alternates: publicUrl ? { canonical: './' } : undefined,
}

export const viewport: Viewport = { themeColor: '#e4e4e4' }

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body>
        <SmoothScroll />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}

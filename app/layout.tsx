import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Archivo, Cabin_Sketch, Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { brand, seoContent } from '@/lib/content/site'
import './globals.css'

// Variable Archivo with its width axis: display sizes use `font-expanded`
// (font-stretch 125%) to echo the logo's wide wordmark (plan §2).
const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-archivo',
  axes: ['wdth'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

// Hand-sketched face for the desktop header menu links only (`font-sketch`).
// Not preloaded: below md the desktop nav is hidden, so phones never need it.
const cabinSketch = Cabin_Sketch({
  subsets: ['latin'],
  weight: '700',
  variable: '--font-cabin-sketch',
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(`https://${brand.domain}`),
  title: 'PATRON Construction Company Ltd.',
  description: seoContent.home.description,
  icons: {
    icon: [{ url: brand.logos.icon, sizes: '512x512', type: 'image/png' }],
    apple: brand.logos.icon,
  },
}

export const viewport: Viewport = {
  themeColor: '#172B4D',
  // 'only light' (not just 'light') opts out of browser-forced dark modes:
  // Samsung Internet's dark theme and Chrome's Auto Dark Mode otherwise
  // invert the navy/gold/stone palette on phones set to dark mode.
  colorScheme: 'only light',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} ${cabinSketch.variable} bg-background`}>
      <body className="antialiased">
        {children}
        <Toaster />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

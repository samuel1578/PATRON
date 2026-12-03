import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Archivo, Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { brand } from '@/lib/content/site'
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

export const metadata: Metadata = {
  metadataBase: new URL(`https://${brand.domain}`),
  title: 'PATRON Construction Company Ltd.',
  description:
    'Residential and commercial construction across Ghana for over 20 years. Hotels, apartments, factories and schools. Strong Foundation. Strong Future.',
  icons: {
    icon: [{ url: brand.logos.icon, sizes: '512x512', type: 'image/png' }],
    apple: brand.logos.icon,
  },
}

export const viewport: Viewport = {
  themeColor: '#172B4D',
  colorScheme: 'light',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} bg-background`}>
      <body className="antialiased">
        {children}
        <Toaster />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

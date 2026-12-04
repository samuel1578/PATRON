import Link from 'next/link'
import { SiteFooter } from '@/components/site/site-footer'
import { CraneIllustration } from '@/components/site/crane-illustration'
import { SiteHeader } from '@/components/site/site-header'
import { Button } from '@/components/ui/button'
import { notFoundContent } from '@/lib/content/site'

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main id="main" className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-4 pb-24 pt-32 md:grid-cols-2 md:px-8 md:pt-40">
        <div className="flex flex-col gap-6">
        <h1 className="font-expanded text-4xl font-extrabold tracking-tight text-navy text-balance md:text-6xl">
          {notFoundContent.heading}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{notFoundContent.text}</p>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button render={<Link href="/" />} nativeButton={false} className="btn-art-primary h-11 bg-navy px-6 font-semibold text-white hover:bg-navy/90">
            {notFoundContent.homeLabel}
          </Button>
          <Button
            render={<Link href="/projects" />} nativeButton={false}
            variant="outline"
            className="btn-art-secondary h-11 border-navy px-6 font-semibold text-navy hover:bg-navy hover:text-white"
          >
            {notFoundContent.projectsLabel}
          </Button>
          <Button
            render={<Link href="/contact" />} nativeButton={false}
            variant="outline"
            className="btn-art-secondary h-11 border-navy px-6 font-semibold text-navy hover:bg-navy hover:text-white"
          >
            {notFoundContent.contactLabel}
          </Button>
        </div>
        </div>
        <CraneIllustration className="w-full max-w-lg text-navy md:justify-self-end" />
      </main>
      <SiteFooter />
    </div>
  )
}

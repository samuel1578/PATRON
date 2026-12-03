import type { Metadata } from 'next'
import { CtaBand } from '@/components/site/cta-band'
import { PageHeader } from '@/components/site/page-header'
import { ServicesSiteModel } from '@/components/site/services-site-model'
import { ServicesSitePoster } from '@/components/three/posters/services-site-poster'
import { seoContent, servicesPageContent } from '@/lib/content/site'

export const metadata: Metadata = {
  title: seoContent.services.title,
  description: seoContent.services.description,
}

export default function ServicesPage() {
  return (
    <>
      <PageHeader heading={servicesPageContent.heading} intro={servicesPageContent.intro} />
      <ServicesSiteModel poster={<ServicesSitePoster />} />
      <CtaBand lead={servicesPageContent.ctaLead} />
    </>
  )
}

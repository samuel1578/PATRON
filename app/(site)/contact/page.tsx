import type { Metadata } from 'next'
import { ContactDetails } from '@/components/site/contact-details'
import { ContactWorkspace } from '@/components/site/contact-workspace'
import { PageHeader } from '@/components/site/page-header'
import { ContactBlueprintPoster } from '@/components/three/posters/contact-blueprint-poster'
import { contactPageContent, seoContent } from '@/lib/content/site'

export const metadata: Metadata = {
  title: seoContent.contact.title,
  description: seoContent.contact.description,
}

type ContactPageProps = {
  searchParams: Promise<{ fail?: string | string[] }>
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const { fail } = await searchParams
  const forceFail = fail === '1'

  return (
    <>
      <PageHeader heading={contactPageContent.heading} intro={contactPageContent.intro} compact />
      <section className="bg-background py-16 md:py-24">
        <ContactWorkspace forceFail={forceFail} poster={<ContactBlueprintPoster />}>
          <ContactDetails />
        </ContactWorkspace>
      </section>
    </>
  )
}

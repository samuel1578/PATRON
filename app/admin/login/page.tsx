import type { Metadata } from 'next'
import Image from 'next/image'
import { LoginForm } from '@/components/admin/login-form'
import { brand } from '@/lib/content/site'

export const metadata: Metadata = {
  title: 'Sign in — PATRON Admin',
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-stone px-4 py-16">
      <div className="flex w-full max-w-sm flex-col gap-8 border-t-4 border-gold bg-background p-8 shadow-sm md:p-10">
        <div className="flex flex-col items-center gap-6">
          <Image
            src={brand.logos.full}
            alt="PATRON Construction Company Ltd. logo"
            width={1230}
            height={716}
            className="h-auto w-48"
            priority
          />
          <h1 className="text-center font-heading text-2xl font-bold text-navy text-balance">
            Sign in to manage projects
          </h1>
        </div>
        <LoginForm />
      </div>
    </main>
  )
}

'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { hasAdminSession } from '@/lib/admin/session'

export function AdminGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter()
  const [isSignedIn, setIsSignedIn] = useState(false)

  useEffect(() => {
    if (hasAdminSession()) {
      setIsSignedIn(true)
      return
    }
    router.replace('/admin/login')
  }, [router])

  if (!isSignedIn) return null

  return children
}

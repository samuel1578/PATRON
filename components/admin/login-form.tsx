'use client'

import { useRouter } from 'next/navigation'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { startAdminSession } from '@/lib/admin/session'

export function LoginForm() {
  const router = useRouter()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startAdminSession()
    router.replace('/admin')
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="admin-email">Email</Label>
        <Input id="admin-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="admin-password">Password</Label>
        <Input id="admin-password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <Button type="submit" className="h-11 bg-navy font-semibold text-white hover:bg-navy/90">
        Sign in
      </Button>
      <div className="flex flex-col items-center gap-3 text-center">
        <Button
          type="button"
          variant="link"
          className="text-navy"
          onClick={() => toast.info('Password reset is not available in this demo.')}
        >
          Forgot password?
        </Button>
        <p className="text-sm text-muted-foreground">Demo only: any email and password signs in.</p>
      </div>
    </form>
  )
}

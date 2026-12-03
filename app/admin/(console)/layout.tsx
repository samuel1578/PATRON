import { AdminGate } from '@/components/admin/admin-gate'
import { AdminShell } from '@/components/admin/admin-shell'
import { AdminStoreProvider } from '@/lib/admin/admin-store'

export default function AdminConsoleLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AdminGate>
      <AdminStoreProvider>
        <AdminShell>{children}</AdminShell>
      </AdminStoreProvider>
    </AdminGate>
  )
}

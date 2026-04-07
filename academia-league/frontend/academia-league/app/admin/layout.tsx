import type { ReactNode } from 'react'

import { AdminWorkspaceShell } from './components/admin-workspace-shell'

interface AdminLayoutProps {
  children: ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return <AdminWorkspaceShell>{children}</AdminWorkspaceShell>
}

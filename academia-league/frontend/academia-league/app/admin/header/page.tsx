import { redirect } from 'next/navigation'
import { DEFAULT_ADMIN_ROUTE } from '@/lib/features/admin/constants'

export default function AdminHeaderPage() {
  redirect(DEFAULT_ADMIN_ROUTE)
}

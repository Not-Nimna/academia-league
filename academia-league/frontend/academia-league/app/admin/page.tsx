import LeagueAdminPage from '@/app/leagues/admin/page'
import { LeaguesSessionProvider } from '@/app/leagues/components'

export default function AdminPage() {
  return (
    <LeaguesSessionProvider>
      <LeagueAdminPage />
    </LeaguesSessionProvider>
  )
}

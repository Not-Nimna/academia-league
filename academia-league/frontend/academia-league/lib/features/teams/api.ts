import { LEAGUES_API } from '@/lib/features/leagues/api'
import type { League } from '@/lib/features/leagues/types'

export async function getTeamLeagues(): Promise<League[]> {
  const leagues = await LEAGUES_API.getLeagues()
  return leagues.filter((league) => league.myRole === 'member' && league.myStatus === 'active')
}

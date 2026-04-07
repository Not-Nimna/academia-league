import { mockLeagues } from '@/lib/features/leagues/data/mock'
import type { League } from '@/lib/features/leagues/types'

export function getTeamLeagues(): League[] {
  return mockLeagues
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Input } from '@/app/leagues/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/leagues/components/ui/tabs'
import { LeagueCard } from './league-card'
import { LeagueFilters } from './league-filters'
import { JoinLeagueDialog } from './join-league-dialog'
import { mockLeagues, mockPendingInvites } from '@/lib/features/leagues/data/mock'
import type { League } from '@/lib/features/leagues/types'

export function LeaguesPageView() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLeague, setSelectedLeague] = useState<League | null>(null)
  const [showJoinDialog, setShowJoinDialog] = useState(false)
  const [selectedSemesters, setSelectedSemesters] = useState<string[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [selectedCapacity, setSelectedCapacity] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])

  const handleLeagueClick = (league: League) => {
    setSelectedLeague(league)
    setShowJoinDialog(true)
  }

  const handleJoinLeague = (leagueId: string) => {
    router.push(`/leagues/${leagueId}`)
  }

  const toggleFilter = (
    current: string[],
    value: string,
    setter: (value: string[]) => void,
  ) => {
    if (current.includes(value)) {
      setter(current.filter((item) => item !== value))
      return
    }

    setter([...current, value])
  }

  const filteredLeagues = mockLeagues.filter((league) => {
    if (searchQuery && !league.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }

    return true
  })

  return (
    <div className="p-6">
      <div className="flex gap-8">
        <aside className="w-64 shrink-0">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search leagues..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="pl-9"
              />
            </div>
            <Button className="w-full mt-3">Search</Button>
          </div>

          <LeagueFilters
            selectedSemesters={selectedSemesters}
            selectedTags={selectedTags}
            selectedCapacity={selectedCapacity}
            selectedTypes={selectedTypes}
            onSemesterChange={(value) => toggleFilter(selectedSemesters, value, setSelectedSemesters)}
            onTagChange={(value) => toggleFilter(selectedTags, value, setSelectedTags)}
            onCapacityChange={(value) => toggleFilter(selectedCapacity, value, setSelectedCapacity)}
            onTypeChange={(value) => toggleFilter(selectedTypes, value, setSelectedTypes)}
          />
        </aside>

        <main className="flex-1">
          <Tabs defaultValue="joined" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="joined">Joined</TabsTrigger>
              <TabsTrigger value="browse">Browse All</TabsTrigger>
            </TabsList>

            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium">Pending League Invites</span>
              </div>
              <div className="flex gap-3">
                {mockPendingInvites.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center gap-3 px-4 py-2 bg-card rounded-lg border"
                  >
                    <div>
                      <p className="font-medium text-sm">{invite.leagueName}</p>
                      <p className="text-xs text-muted-foreground">{invite.inviteCount} members</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Decline</Button>
                      <Button size="sm">Join</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <TabsContent value="joined" className="mt-0">
              <div className="grid gap-4">
                {filteredLeagues.slice(0, 3).map((league) => (
                  <LeagueCard key={league.id} league={league} onClick={() => handleLeagueClick(league)} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="browse" className="mt-0">
              <div className="grid gap-4">
                {filteredLeagues.map((league) => (
                  <LeagueCard key={league.id} league={league} onClick={() => handleLeagueClick(league)} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      <JoinLeagueDialog
        open={showJoinDialog}
        onOpenChange={setShowJoinDialog}
        league={selectedLeague}
        onJoin={handleJoinLeague}
      />
    </div>
  )
}

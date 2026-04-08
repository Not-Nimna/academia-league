'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Input } from '@/app/leagues/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/leagues/components/ui/tabs'
import { CreateLeagueDialog } from '@/app/admin/create-new-league/components/create-league-dialog'
import { LeagueCard } from './league-card'
import { LeagueFilters } from './league-filters'
import { JoinLeagueDialog } from './join-league-dialog'
import { ADMIN_API } from '@/lib/features/admin/api'
import { persistSelectedAdminLeagueId } from '@/lib/features/admin/hooks'
import { LEAGUES_API } from '@/lib/features/leagues/api'
import { mockPendingInvites } from '@/lib/features/leagues/data/mock'
import { useLeaguesSession } from '@/lib/features/leagues/hooks'
import type { League } from '@/lib/features/leagues/types'

export function LeaguesPageView() {
  const router = useRouter()
  const { isAdmin } = useLeaguesSession()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLeague, setSelectedLeague] = useState<League | null>(null)
  const [showJoinDialog, setShowJoinDialog] = useState(false)
  const [showCreateLeagueDialog, setShowCreateLeagueDialog] = useState(false)
  const [leagues, setLeagues] = useState<League[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedSemesters, setSelectedSemesters] = useState<string[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [selectedCapacity, setSelectedCapacity] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])

  useEffect(() => {
    let cancelled = false

    void LEAGUES_API.getLeagues()
      .then((items) => {
        if (!cancelled) {
          setLeagues(items)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const handleLeagueClick = (league: League) => {
    if (!isAdmin && league.myRole) {
      router.push('/dashboard')
      return
    }

    setSelectedLeague(league)
    setShowJoinDialog(true)
  }

  const handleJoinLeague = (leagueId: string) => {
    if (isAdmin) {
      persistSelectedAdminLeagueId(leagueId)
      router.push('/admin/league-config')
      return
    }

    router.push('/dashboard')
  }

  const handleCreateLeague = async (draft: Partial<League>) => {
    const createdLeague = await ADMIN_API.createLeague(draft)
    setLeagues((current) => [createdLeague, ...current])
    persistSelectedAdminLeagueId(createdLeague.id)
    router.push('/admin/league-config')
    return createdLeague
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

  const filteredLeagues = leagues.filter((league) => {
    if (searchQuery && !league.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }

    return true
  })
  const joinedLeagues = filteredLeagues.filter((league) => Boolean(league.myRole))
  const availableLeagues = filteredLeagues.filter((league) => !league.myRole)

  const leagueActionLabel = isAdmin ? 'Manage League' : 'View League'

  return (
    <div className="p-6">
      <div className={isAdmin ? 'block' : 'flex gap-8'}>
        {!isAdmin ? (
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
              <Button className="mt-3 w-full">Search</Button>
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
        ) : null}

        <main className="flex-1">
          {isAdmin ? (
            <section className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold tracking-tight">My leagues</h2>
                  <p className="text-sm text-muted-foreground">
                    Select a league you manage to open its admin controls.
                  </p>
                </div>

                <Button size="sm" onClick={() => setShowCreateLeagueDialog(true)}>
                  Create league
                </Button>
              </div>

              {isLoading ? (
                <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                  Loading leagues...
                </div>
              ) : filteredLeagues.length === 0 ? (
                <div className="rounded-xl border bg-card p-6">
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold">No leagues yet</h3>
                    <p className="text-sm text-muted-foreground">
                      This admin account is not managing any leagues yet. Create one to get
                      started.
                    </p>
                  </div>
                  <div className="mt-4">
                    <Button size="sm" onClick={() => setShowCreateLeagueDialog(true)}>
                      Create your first league
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredLeagues.map((league) => (
                    <LeagueCard
                      key={league.id}
                      league={league}
                      actionLabel={leagueActionLabel}
                      onClick={() => handleLeagueClick(league)}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <Tabs defaultValue="browse" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="browse">Available</TabsTrigger>
                <TabsTrigger value="joined">Joined</TabsTrigger>
              </TabsList>

              <div className="mb-6">
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-sm font-medium">Pending League Invites</span>
                </div>
                <div className="flex gap-3">
                  {mockPendingInvites.map((invite) => (
                    <div
                      key={invite.id}
                      className="flex items-center gap-3 rounded-lg border bg-card px-4 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium">{invite.leagueName}</p>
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
                {isLoading ? (
                  <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                    Loading leagues...
                  </div>
                ) : joinedLeagues.length === 0 ? (
                  <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                    You have not joined any leagues yet. Browse available leagues to get started.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {joinedLeagues.map((league) => (
                      <LeagueCard
                        key={league.id}
                        league={league}
                        actionLabel={leagueActionLabel}
                        onClick={() => handleLeagueClick(league)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="browse" className="mt-0">
                {isLoading ? (
                  <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                    Loading leagues...
                  </div>
                ) : availableLeagues.length === 0 ? (
                  <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                    You are already in every available league that matches these filters.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {availableLeagues.map((league) => (
                      <LeagueCard
                        key={league.id}
                        league={league}
                        actionLabel={leagueActionLabel}
                        onClick={() => handleLeagueClick(league)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}

          {!isLoading && filteredLeagues.length === 0 ? (
            <div className="mt-6 rounded-xl border bg-card p-6 text-sm text-muted-foreground">
              {isAdmin
                ? 'No leagues are assigned to this admin account yet.'
                : 'No leagues matched your current filters.'}
            </div>
          ) : null}
        </main>
      </div>

      <JoinLeagueDialog
        open={showJoinDialog}
        onOpenChange={setShowJoinDialog}
        league={selectedLeague}
        mode={isAdmin ? 'admin' : 'participant'}
        onJoin={handleJoinLeague}
      />
      <CreateLeagueDialog
        open={showCreateLeagueDialog}
        onOpenChange={setShowCreateLeagueDialog}
        onSuccess={handleCreateLeague}
      />
    </div>
  )
}

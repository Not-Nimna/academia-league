'use client'

import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Button } from './button'
import { Input } from './input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'
import { JoinLeagueDialog } from './join-league-dialog'
import { useLeaguesPage } from '../hooks'
import { LeagueCard } from './league-card'
import { LeagueFilters } from './league-filters'

export function LeaguesPageView() {
  const router = useRouter()
  const {
    filteredLeagues,
    pendingInvites,
    hasActiveFilters,
    searchQuery,
    selectedLeague,
    selectedSemesters,
    selectedTags,
    selectedCapacity,
    selectedTypes,
    showJoinDialog,
    setSearchQuery,
    setShowJoinDialog,
    clearFilters,
    handleLeagueClick,
    toggleSemester,
    toggleTag,
    toggleCapacity,
    toggleType,
  } = useLeaguesPage()

  const handleJoinLeague = () => {
    router.push('/team')
  }

  return (
    <div className="p-6">
      <div className="flex gap-8">
        <aside className="w-64 shrink-0">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search leagues..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              className="mt-3 w-full"
              variant="outline"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
            >
              Clear Filters
            </Button>
          </div>

          <LeagueFilters
            selectedSemesters={selectedSemesters}
            selectedTags={selectedTags}
            selectedCapacity={selectedCapacity}
            selectedTypes={selectedTypes}
            onSemesterChange={toggleSemester}
            onTagChange={toggleTag}
            onCapacityChange={toggleCapacity}
            onTypeChange={toggleType}
          />
        </aside>

        <main className="flex-1">
          <Tabs defaultValue="joined" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="joined">Joined</TabsTrigger>
              <TabsTrigger value="browse">Browse All</TabsTrigger>
            </TabsList>

            <div className="mb-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-sm font-medium">Pending League Invites</span>
                <span className="text-xs text-muted-foreground">
                  {filteredLeagues.length} league
                  {filteredLeagues.length === 1 ? '' : 's'} found
                </span>
              </div>
              <div className="flex gap-3">
                {pendingInvites.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center gap-3 rounded-lg border bg-card px-4 py-2"
                  >
                    <div>
                      <p className="text-sm font-medium">{invite.leagueName}</p>
                      <p className="text-xs text-muted-foreground">
                        {invite.inviteCount} members
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        Decline
                      </Button>
                      <Button size="sm">Join</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <TabsContent value="joined" className="mt-0">
              {filteredLeagues.length > 0 ? (
                <div className="grid gap-4">
                  {filteredLeagues.slice(0, 3).map((league) => (
                    <LeagueCard
                      key={league.id}
                      league={league}
                      onClick={() => handleLeagueClick(league)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                  No joined leagues match the selected filters.
                </div>
              )}
            </TabsContent>

            <TabsContent value="browse" className="mt-0">
              {filteredLeagues.length > 0 ? (
                <div className="grid gap-4">
                  {filteredLeagues.map((league) => (
                    <LeagueCard
                      key={league.id}
                      league={league}
                      onClick={() => handleLeagueClick(league)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                  No leagues match the selected filters.
                </div>
              )}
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

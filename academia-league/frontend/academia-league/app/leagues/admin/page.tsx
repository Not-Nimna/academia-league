'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, CheckCircle2, Layers3, Plus, Sparkles } from 'lucide-react'

import {
  ActivityLogTab,
  Badge,
  Button,
  Card,
  CardContent,
  DraftControlsTab,
  GradeVerificationTab,
  LeagueConfigTab,
  LeagueControlsTab,
  ParticipantsTab,
  ScoringRulesTab,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useLeaguesSession,
} from '@/app/leagues/components'
import { LEAGUES_API } from '@/lib/features/leagues'
import type { League } from '@/lib/features/leagues'
import { toast } from 'sonner'

const workspaceTabs = [
  { value: 'leagues', label: 'My Leagues' },
  { value: 'controls', label: 'League Controls' },
] as const

const adminTabs = [
  { value: 'config', label: 'Config' },
  { value: 'participants', label: 'Participants' },
  { value: 'draft', label: 'Draft' },
  { value: 'verification', label: 'Verification' },
  { value: 'scoring', label: 'Scoring' },
  { value: 'activity', label: 'Activity' },
  { value: 'controls', label: 'Controls' },
] as const

function LeagueAdminPageContent() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useLeaguesSession()
  const [adminTab, setAdminTab] = useState<(typeof adminTabs)[number]['value']>('config')
  const [leagues, setLeagues] = useState<League[]>([])
  const [selectedLeagueId, setSelectedLeagueId] = useState<string>('')
  const [isCreatingLeague, setIsCreatingLeague] = useState(false)
  const workspaceTab =
    searchParams.get('view') === 'controls' ? 'controls' : 'leagues'
  const adminBaseRoute = pathname.startsWith('/admin') ? '/admin' : '/leagues/admin'

  useEffect(() => {
    let cancelled = false

    void LEAGUES_API.getLeagues()
      .then((items) => {
        if (cancelled) return

        setLeagues(items)
        setSelectedLeagueId((current) => current || items[0]?.id || '')
        setIsCreatingLeague(items.length === 0)
      })
      .catch((error) => {
        if (cancelled) return
        toast.error(error instanceof Error ? error.message : 'Could not load admin leagues')
      })

    return () => {
      cancelled = true
    }
  }, [user])

  const selectedLeague = useMemo(
    () => leagues.find((league) => league.id === selectedLeagueId) ?? leagues[0] ?? null,
    [leagues, selectedLeagueId],
  )
  const scoringLocked = selectedLeague?.status === 'active'
  const activeAdminTab = scoringLocked && adminTab === 'scoring' ? 'config' : adminTab

  const beginCreateLeague = () => {
    setIsCreatingLeague(true)
    setWorkspaceView('controls')
    setAdminTab('config')
  }

  const setWorkspaceView = (view: 'leagues' | 'controls') => {
    const nextParams = new URLSearchParams(searchParams.toString())
    nextParams.set('view', view)
    router.replace(`${adminBaseRoute}?${nextParams.toString()}`)
  }

  const handleCreateLeague = async (leagueDraft: Partial<League>) => {
    try {
      const nextLeague = await LEAGUES_API.createLeague(leagueDraft)
      setLeagues((current) => [nextLeague, ...current])
      setSelectedLeagueId(nextLeague.id)
      setIsCreatingLeague(false)
      setWorkspaceView('controls')
      setAdminTab('config')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create league')
    }
  }

  const handleSaveLeague = async (leagueDraft: Partial<League>) => {
    if (!selectedLeague) return

    try {
      const updatedLeague = await LEAGUES_API.updateLeague(selectedLeague.id, leagueDraft)
      setLeagues((current) =>
        current.map((league) => (league.id === updatedLeague.id ? updatedLeague : league)),
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save league configuration')
    }
  }

  const handleLeagueUpdated = (updatedLeague: League) => {
    setLeagues((current) =>
      current.map((league) => (league.id === updatedLeague.id ? updatedLeague : league)),
    )
  }

  const handleLeagueDeleted = (leagueId: string) => {
    setLeagues((current) => current.filter((league) => league.id !== leagueId))
    setSelectedLeagueId((current) => (current === leagueId ? '' : current))
    setWorkspaceView('leagues')
  }

  const openLeagueControls = (leagueId: string) => {
    setSelectedLeagueId(leagueId)
    setIsCreatingLeague(false)
    setWorkspaceView('controls')
    setAdminTab('config')
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="border-b bg-muted/30 px-4 py-3 sm:px-6">
        <p className="text-sm font-medium text-foreground">League Admin</p>
        <h1 className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
          Leagues Admin Workspace
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a league from the configuration screen, then manage participants,
          draft flow, and league controls from the same workspace.
        </p>
      </div>

      <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-5">
        <Tabs
          value={workspaceTab}
          onValueChange={(value) => setWorkspaceView(value as 'leagues' | 'controls')}
          className="gap-4"
        >
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1.5 rounded-lg bg-muted p-1.5">
            {workspaceTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="h-8 flex-none px-3"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="leagues" className="space-y-4">
            {leagues.length > 0 ? (
              <section className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <Layers3 className="h-4 w-4 text-primary" />
                    <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Choose A League
                    </h2>
                  </div>
                  <Button onClick={beginCreateLeague}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create League
                  </Button>
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {leagues.map((league) => {
                    const isSelected = league.id === selectedLeague?.id

                    return (
                      <button
                        key={league.id}
                        type="button"
                        onClick={() => setSelectedLeagueId(league.id)}
                        className="text-left"
                      >
                        <Card
                          className={
                            isSelected
                              ? 'border-primary bg-primary/5 shadow-sm'
                              : 'border-border/80 transition hover:border-primary/50 hover:bg-muted/30'
                          }
                        >
                          <CardContent className="space-y-3 p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-lg font-semibold text-foreground">{league.name}</p>
                                <p className="mt-0.5 text-sm text-muted-foreground">{league.semester}</p>
                              </div>
                              {isSelected ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                              ) : null}
                            </div>

                            <p className="line-clamp-2 text-sm text-muted-foreground">
                              {league.description}
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                              <Badge variant="outline" className="text-xs">{league.status}</Badge>
                              <Badge variant="outline" className="text-xs">
                                {league.currentParticipants}/{league.maxParticipants} participants
                              </Badge>
                              <Badge variant="outline" className="text-xs">{league.scoringModel}</Badge>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                variant={isSelected ? 'default' : 'outline'}
                                onClick={(event) => {
                                  event.stopPropagation()
                                  openLeagueControls(league.id)
                                }}
                                className="h-8 flex-1 px-3 text-xs"
                              >
                                Open Controls
                                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </button>
                    )
                  })}
                </div>
              </section>
            ) : (
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-2xl">
                    <div className="mb-2 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                        New Admin Setup
                      </p>
                    </div>
                    <h2 className="text-xl font-semibold text-foreground">
                      You do not have any leagues yet
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Start by creating your first league in the configuration screen. Once it exists,
                      you can come back here anytime to pick which league to manage.
                    </p>
                  </div>
                  <Button onClick={beginCreateLeague}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First League
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="controls" className="space-y-4">
            {isCreatingLeague ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                      New League Setup
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      Create a new league
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => setWorkspaceView('leagues')} className="h-8 px-3 text-xs">
                    Back to My Leagues
                  </Button>
                </div>

                <LeagueConfigTab
                  key="create-league"
                  mode="create"
                  onCreate={handleCreateLeague}
                />
              </>
            ) : selectedLeague ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                      Controlling
                    </span>
                    <span className="truncate text-sm font-medium text-foreground">
                      {selectedLeague.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {selectedLeague.semester}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge className="text-[11px]">{selectedLeague.visibility}</Badge>
                    <Badge variant="outline" className="text-[11px]">{selectedLeague.status}</Badge>
                  </div>
                </div>

                <Tabs
                  value={activeAdminTab}
                  onValueChange={(value) =>
                    setAdminTab(value as (typeof adminTabs)[number]['value'])
                  }
                  className="gap-4"
                >
                  <TabsList className="h-auto w-full flex-wrap justify-start gap-1.5 rounded-lg bg-muted p-1.5">
                    {adminTabs.map((tab) => (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="h-8 flex-none px-3 text-xs"
                        disabled={tab.value === 'scoring' && scoringLocked}
                      >
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <TabsContent value="config">
                    <LeagueConfigTab
                      key={selectedLeague.id}
                      league={selectedLeague}
                      onSave={handleSaveLeague}
                    />
                  </TabsContent>
                  <TabsContent value="participants">
                    <ParticipantsTab leagueId={selectedLeague.id} leagueName={selectedLeague.name} />
                  </TabsContent>
                  <TabsContent value="draft">
                    <DraftControlsTab
                      key={selectedLeague.id}
                      leagueId={selectedLeague.id}
                      leagueName={selectedLeague.name}
                    />
                  </TabsContent>
                  <TabsContent value="verification">
                    <GradeVerificationTab
                      key={selectedLeague.id}
                      leagueId={selectedLeague.id}
                      leagueName={selectedLeague.name}
                    />
                  </TabsContent>
                  <TabsContent value="scoring">
                    <ScoringRulesTab
                      key={selectedLeague.id}
                      leagueId={selectedLeague.id}
                      leagueName={selectedLeague.name}
                    />
                  </TabsContent>
                  <TabsContent value="activity">
                    <ActivityLogTab leagueId={selectedLeague.id} />
                  </TabsContent>
                  <TabsContent value="controls">
                    <LeagueControlsTab
                      key={selectedLeague.id}
                      league={selectedLeague}
                      onLeagueUpdated={handleLeagueUpdated}
                      onLeagueDeleted={handleLeagueDeleted}
                    />
                  </TabsContent>
                </Tabs>
              </>
            ) : (
              <Card>
                <CardContent className="flex flex-col gap-3 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">No league selected yet</p>
                    <p className="text-sm text-muted-foreground">
                      Open the `My Leagues` tab to create a league or choose one before editing controls.
                    </p>
                  </div>
                  <Button onClick={beginCreateLeague}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create League
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}

export default function LeagueAdminPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background p-6 text-sm text-muted-foreground">Loading admin workspace...</main>}>
      <LeagueAdminPageContent />
    </Suspense>
  )
}

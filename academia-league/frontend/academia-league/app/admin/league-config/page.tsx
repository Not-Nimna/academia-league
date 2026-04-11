'use client'

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { useAdminWorkspace } from '@/lib/features/admin/hooks'
import { normalizeCourseList } from '@/lib/features/courses/utils'
import type { League } from '@/lib/features/leagues/types'
import { LeagueCoursesCard } from './components/league-courses-card'
import { LeagueDetailsCard } from './components/league-details-card'
import { SeasonBudgetCard } from './components/season-budget-card'

interface LeagueConfigFormState {
  name: string
  description: string
  maxParticipants: number
  maxRosterSize: number
  visibility: League['visibility']
  seasonStart: string
  seasonEnd: string
  teamBudgetCap: number
  scoringModel: League['scoringModel']
  courseTags: string[]
}

function buildFormState(league: League | null): LeagueConfigFormState {
  return {
    name: league?.name ?? '',
    description: league?.description ?? '',
    maxParticipants: league?.maxParticipants ?? 0,
    maxRosterSize: league?.maxRosterSize ?? 5,
    visibility: league?.visibility ?? 'private',
    seasonStart: league?.seasonStart ?? '',
    seasonEnd: league?.seasonEnd ?? '',
    teamBudgetCap: league?.teamBudgetCap ?? 0,
    scoringModel: league?.scoringModel ?? 'weighted_average',
    courseTags: normalizeCourseList(league?.courseTags ?? []),
  }
}

export default function LeagueConfigPage() {
  const { isLoading, selectedLeague, setHasUnsavedChanges, updateLeague } = useAdminWorkspace()
  const [formState, setFormState] = useState<LeagueConfigFormState>(buildFormState(selectedLeague))
  const [savedFormState, setSavedFormState] = useState<LeagueConfigFormState>(buildFormState(selectedLeague))
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(true)
  const [hasSaved, setHasSaved] = useState(false)

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(formState) !== JSON.stringify(savedFormState),
    [formState, savedFormState],
  )

  useEffect(() => {
    const nextFormState = buildFormState(selectedLeague)
    setFormState(nextFormState)
    setSavedFormState(nextFormState)
    setIsEditing(true)
    setHasSaved(false)
  }, [selectedLeague])

  useEffect(() => {
    setHasUnsavedChanges(hasUnsavedChanges)

    return () => {
      setHasUnsavedChanges(false)
    }
  }, [hasUnsavedChanges, setHasUnsavedChanges])

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasUnsavedChanges) {
        return
      }

      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [hasUnsavedChanges])

  if (isLoading && !selectedLeague) {
    return (
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">
          Loading league configuration...
        </CardContent>
      </Card>
    )
  }

  if (!selectedLeague) {
    return (
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">
          Create or select a league to manage its configuration.
        </CardContent>
      </Card>
    )
  }

  const handleSave = async () => {
    setIsSaving(true)

    try {
      const updatedLeague = await updateLeague(selectedLeague.id, formState)

      if (updatedLeague) {
        const nextFormState = buildFormState(updatedLeague)
        setFormState(nextFormState)
        setSavedFormState(nextFormState)
        setHasSaved(true)
        setIsEditing(false)
        toast.success(`Saved configuration for ${updatedLeague.name}`)
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.02fr_1fr]">
      <div className="grid gap-6">
        <LeagueDetailsCard
          name={formState.name}
          description={formState.description}
          maxParticipants={formState.maxParticipants}
          maxRosterSize={formState.maxRosterSize}
          visibility={formState.visibility}
          disabled={!isEditing}
          onNameChange={(value) => setFormState((current) => ({ ...current, name: value }))}
          onDescriptionChange={(value) =>
            setFormState((current) => ({ ...current, description: value }))
          }
          onMaxParticipantsChange={(value) =>
            setFormState((current) => ({ ...current, maxParticipants: value }))
          }
          onMaxRosterSizeChange={(value) =>
            setFormState((current) => ({ ...current, maxRosterSize: value }))
          }
          onVisibilityChange={(value) =>
            setFormState((current) => ({ ...current, visibility: value }))
          }
        />

        <LeagueCoursesCard
          courses={formState.courseTags}
          disabled={!isEditing}
          onCoursesChange={(value) =>
            setFormState((current) => ({ ...current, courseTags: value }))
          }
        />
      </div>

      <SeasonBudgetCard
        seasonStart={formState.seasonStart}
        seasonEnd={formState.seasonEnd}
        teamBudgetCap={formState.teamBudgetCap}
        disabled={!isEditing}
        hasSaved={hasSaved}
        onSeasonStartChange={(value) =>
          setFormState((current) => ({ ...current, seasonStart: value }))
        }
        onSeasonEndChange={(value) =>
          setFormState((current) => ({ ...current, seasonEnd: value }))
        }
        onTeamBudgetCapChange={(value) =>
          setFormState((current) => ({ ...current, teamBudgetCap: value }))
        }
        onEdit={() => setIsEditing(true)}
        onSave={() => void handleSave()}
        isSaving={isSaving}
      />
    </div>
  )
}

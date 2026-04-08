'use client'

import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminScoringRules, useAdminWorkspace } from '@/lib/features/admin/hooks'
import type { BonusRule, PointsPerGrade, ScoringWeights } from '@/lib/features/leagues/types'
import { BonusRulesCard } from './components/bonus-rules-card'
import { PointsPerGradeCard } from './components/points-per-grade-card'
import { ScoringWeightsCard } from './components/scoring-weights-card'

export default function ScoringRulesPage() {
  const { selectedLeague } = useAdminWorkspace()
  const { scoringRules, setScoringRules } = useAdminScoringRules(selectedLeague?.id)
  const [weights, setWeights] = useState<ScoringWeights>({
    exams: 0,
    assignments: 0,
    projects: 0,
    quizzes: 0,
    participation: 0,
  })
  const [pointsPerGrade, setPointsPerGrade] = useState<PointsPerGrade>({
    'A+': 100,
    A: 100,
    'A-': 90,
    'B+': 80,
    B: 80,
    'B-': 70,
    'C+': 60,
    C: 60,
    'C-': 50,
    D: 40,
    F: 0,
  })
  const [bonusRules, setBonusRules] = useState<BonusRule[]>([])
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!scoringRules) return

    setWeights(scoringRules.weights)
    setPointsPerGrade(scoringRules.pointsPerGrade)
    setBonusRules(scoringRules.bonusRules)
  }, [scoringRules])

  if (!selectedLeague) {
    return (
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">
          Create or select a league to manage scoring rules.
        </CardContent>
      </Card>
    )
  }

  const handleSave = async () => {
    if (!scoringRules) {
      toast.error('Scoring rules are not ready yet')
      return
    }

    setIsSaving(true)

    try {
      const updatedRules = await ADMIN_API.saveScoringRules(selectedLeague.id, {
        ...scoringRules,
        weights,
        pointsPerGrade,
        bonusRules,
      })

      if (updatedRules) {
        setScoringRules(updatedRules)
        setWeights(updatedRules.weights)
        setPointsPerGrade(updatedRules.pointsPerGrade)
        setBonusRules(updatedRules.bonusRules)
      }

      toast.success(`Saved scoring rules for ${selectedLeague.name}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save scoring rules')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <ScoringWeightsCard
        weights={weights}
        onWeightChange={(category, value) =>
          setWeights((current) => ({ ...current, [category]: value }))
        }
        onAddCategory={() =>
          toast.info('Custom categories are not wired into the mock scoring model yet.')
        }
      />

      <PointsPerGradeCard
        pointsPerGrade={pointsPerGrade}
        onPointsChange={(grade, value) =>
          setPointsPerGrade((current) => ({ ...current, [grade]: value }))
        }
      />

      <BonusRulesCard
        bonusRules={bonusRules}
        onAddRule={() =>
          setBonusRules((current) => [
            ...current,
            {
              id: `bonus-${current.length + 1}`,
              name: 'New Bonus Rule',
              description: 'Describe the achievement or milestone.',
              points: 15,
              isActive: true,
            },
          ])
        }
        onDeleteRule={(ruleId) =>
          setBonusRules((current) => current.filter((rule) => rule.id !== ruleId))
        }
      />

      <div className="flex justify-end">
        <Button
          onClick={() => void handleSave()}
          disabled={isSaving}
          className="h-11 rounded-[16px] bg-[#458bd1] px-5 text-sm font-medium shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] hover:bg-[#3b7fbe]"
        >
          <Save className="h-5 w-5" />
          {isSaving ? 'Saving...' : 'Save Scoring Rules'}
        </Button>
      </div>
    </div>
  )
}

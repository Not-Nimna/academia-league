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
      <Card className="rounded-[24px] border-[#e4ddd2] bg-white py-0">
        <CardContent className="px-7 py-8 text-lg text-slate-500">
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
          className="h-12 rounded-xl bg-[#458bd1] px-6 text-lg shadow-[0_6px_14px_rgba(69,139,209,0.24)] hover:bg-[#3c7fc1]"
        >
          <Save className="h-5 w-5" />
          {isSaving ? 'Saving...' : 'Save Scoring Rules'}
        </Button>
      </div>
    </div>
  )
}

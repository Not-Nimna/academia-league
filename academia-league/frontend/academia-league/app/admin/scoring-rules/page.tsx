'use client'

import { useEffect, useState } from 'react'
import { PencilLine, Save } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminScoringRules, useAdminWorkspace } from '@/lib/features/admin/hooks'
import type { AssessmentWeight, PointsPerGrade, ScoringWeights } from '@/lib/features/leagues/types'
import { BonusRulesCard } from './components/bonus-rules-card'
import { PointsPerGradeCard } from './components/points-per-grade-card'

export default function ScoringRulesPage() {
  const { selectedLeague } = useAdminWorkspace()
  const { scoringRules, setScoringRules } = useAdminScoringRules(selectedLeague?.id)
  const [weights, setWeights] = useState<ScoringWeights>({
    gradeMultiplier: 1,
  })
  const [assessmentWeights, setAssessmentWeights] = useState<AssessmentWeight[]>([
    { id: 'assessment-1', name: 'Assignments', component: 'assignments', weight: 2 },
    { id: 'assessment-2', name: 'Midterms', component: 'midterms', weight: 3 },
    { id: 'assessment-3', name: 'Final Exam', component: 'final_exam', weight: 4 },
  ])
  const [pointsPerGrade, setPointsPerGrade] = useState<PointsPerGrade>({
    'A+': 10,
    A: 10,
    'A-': 5,
    'B+': 5,
    B: 0,
    'B-': -5,
    'C+': -5,
    C: -10,
    'C-': -10,
    D: -15,
    F: -20,
  })
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(true)
  const [hasSaved, setHasSaved] = useState(false)

  useEffect(() => {
    if (!scoringRules) return

    setWeights(scoringRules.weights)
    setAssessmentWeights(scoringRules.assessmentWeights)
    setPointsPerGrade(scoringRules.pointsPerGrade)
    setIsEditing(true)
    setHasSaved(false)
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
        assessmentWeights,
        pointsPerGrade,
        bonusRules: [],
      })

      if (updatedRules) {
        setScoringRules(updatedRules)
        setWeights(updatedRules.weights)
        setPointsPerGrade(updatedRules.pointsPerGrade)
        setHasSaved(true)
        setIsEditing(false)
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
      <BonusRulesCard
        assessmentWeights={assessmentWeights}
        disabled={!isEditing}
        onAddRule={() => {
          setAssessmentWeights((current) => [
            ...current,
            {
              id: `assessment-${Date.now()}`,
              name: 'New Assessment',
              component: `assessment_${current.length + 1}`,
              weight: 1,
            },
          ])
        }}
        onDeleteRule={(ruleId) => {
          setAssessmentWeights((current) => current.filter((rule) => rule.id !== ruleId))
        }}
        onUpdateRule={(ruleId, updates) => {
          setAssessmentWeights((current) =>
            current.map((rule) => (rule.id === ruleId ? { ...rule, ...updates } : rule)),
          )
        }}
      />

      <PointsPerGradeCard
        pointsPerGrade={pointsPerGrade}
        disabled={!isEditing}
        onPointsChange={(grade, value) =>
          setPointsPerGrade((current) => ({ ...current, [grade]: value }))
        }
      />
      <div className="flex justify-end">
        {hasSaved && !isEditing ? (
          <span className="mr-3 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            Scoring rules saved
          </span>
        ) : null}
        <Button
          onClick={() => {
            if (isEditing) {
              void handleSave()
              return
            }

            setIsEditing(true)
          }}
          disabled={isSaving}
          className="h-11 rounded-[16px] bg-[#458bd1] px-5 text-sm font-medium shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] hover:bg-[#3b7fbe]"
        >
          {isEditing ? <Save className="h-5 w-5" /> : <PencilLine className="h-5 w-5" />}
          {isEditing ? (isSaving ? 'Saving...' : 'Save Scoring Rules') : 'Edit Scoring Rules'}
        </Button>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Button } from './button'
import { Input } from './input'
import { Badge } from './badge'
import { Slider } from './slider'
import { Switch } from './switch'
import { LEAGUES_API } from '@/lib/features/leagues'
import type { ScoringRules } from '@/lib/features/leagues'
import { toast } from 'sonner'

/**
 * ScoringRulesTab - Admin interface for configuring scoring rules
 * 
 * TODO: Backend Integration
 * - GET /api/leagues/:leagueId/scoring - Fetch scoring configuration
 * - PUT /api/leagues/:leagueId/scoring/weights - Update weight distribution
 * - PUT /api/leagues/:leagueId/scoring/points - Update points per grade
 * - POST /api/leagues/:leagueId/scoring/bonus - Add bonus rule
 * - PUT /api/leagues/:leagueId/scoring/bonus/:id - Update bonus rule
 * - DELETE /api/leagues/:leagueId/scoring/bonus/:id - Delete bonus rule
 */
interface ScoringRulesTabProps {
  leagueId: string
  leagueName: string
}

export function ScoringRulesTab({ leagueId, leagueName }: ScoringRulesTabProps) {
  const [scoringRules, setScoringRules] = useState<ScoringRules | null>(null)
  const [weights, setWeights] = useState({
    exams: 0,
    assignments: 0,
    projects: 0,
    quizzes: 0,
    participation: 0,
  })

  useEffect(() => {
    let cancelled = false

    void LEAGUES_API.getScoringRules(leagueId).then((rules) => {
      if (cancelled) return
      setScoringRules(rules)
      if (rules) {
        setWeights(rules.weights)
      }
    })

    return () => {
      cancelled = true
    }
  }, [leagueId])

  const bonusRules = scoringRules?.bonusRules ?? []

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0)

  const handleSave = async () => {
    if (!scoringRules) {
      toast.error('Scoring rules are not ready yet')
      return
    }

    try {
      const updatedRules = await LEAGUES_API.saveScoringRules(leagueId, {
        ...scoringRules,
        weights,
      })

      if (updatedRules) {
        setScoringRules(updatedRules)
        setWeights(updatedRules.weights)
      }
      toast.success(`Scoring rules saved for ${leagueName}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save scoring rules')
    }
  }

  return (
    <div className="space-y-6">
      {/* Scoring Weight Distribution */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Scoring Weight Distribution</CardTitle>
            <span className={`text-sm ${totalWeight === 100 ? 'text-success' : 'text-destructive'}`}>
              Total: {totalWeight}%
            </span>
          </div>
          {!scoringRules ? (
            <p className="text-sm text-muted-foreground">
              Loading scoring configuration from the backend.
            </p>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Weight bars visualization */}
          <div className="flex h-4 rounded-lg overflow-hidden">
            <div className="bg-blue-500" style={{ width: `${weights.exams}%` }} />
            <div className="bg-green-500" style={{ width: `${weights.assignments}%` }} />
            <div className="bg-amber-500" style={{ width: `${weights.projects}%` }} />
            <div className="bg-purple-500" style={{ width: `${weights.quizzes}%` }} />
            <div className="bg-pink-500" style={{ width: `${weights.participation}%` }} />
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1"><span className="h-3 w-3 bg-blue-500 rounded" /> Exams</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 bg-green-500 rounded" /> Assignments</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 bg-amber-500 rounded" /> Projects</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 bg-purple-500 rounded" /> Quizzes</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 bg-pink-500 rounded" /> Participation</span>
          </div>

          {/* Weight sliders */}
          <div className="space-y-4">
            {Object.entries(weights).map(([category, value]) => (
              <div key={category} className="flex items-center gap-4">
                <span className="w-28 text-sm capitalize">{category}</span>
                <Slider
                  value={[value]}
                  onValueChange={(v) => setWeights({ ...weights, [category]: v[0] })}
                  max={100}
                  step={5}
                  className="flex-1"
                />
                <div className="flex items-center gap-2 w-20">
                  <Input
                    type="number"
                    value={value}
                    onChange={(e) => setWeights({ ...weights, [category]: parseInt(e.target.value) || 0 })}
                    className="h-8 w-14 text-center"
                  />
                  <span className="text-sm">%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Points Per Grade */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Points Per Grade</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 text-sm font-medium text-muted-foreground">LETTER GRADE</th>
                  <th className="text-center py-2 text-sm font-medium text-muted-foreground">A+</th>
                  <th className="text-center py-2 text-sm font-medium text-muted-foreground">A</th>
                  <th className="text-center py-2 text-sm font-medium text-muted-foreground">B</th>
                  <th className="text-center py-2 text-sm font-medium text-muted-foreground">C</th>
                  <th className="text-center py-2 text-sm font-medium text-muted-foreground">D</th>
                  <th className="text-center py-2 text-sm font-medium text-muted-foreground">F</th>
                </tr>
              </thead>
              <tbody>
                {['Exams', 'Assignments', 'Projects', 'Quizzes', 'Participation'].map((category) => (
                  <tr key={category} className="border-b">
                    <td className="py-2 text-sm">{category}</td>
                    <td className="text-center"><Input className="w-12 h-8 text-center mx-auto" defaultValue={String(scoringRules?.pointsPerGrade['A+'] ?? 100)} /></td>
                    <td className="text-center"><Input className="w-12 h-8 text-center mx-auto" defaultValue={String(scoringRules?.pointsPerGrade.A ?? 100)} /></td>
                    <td className="text-center"><Input className="w-12 h-8 text-center mx-auto" defaultValue={String(scoringRules?.pointsPerGrade.B ?? 60)} /></td>
                    <td className="text-center"><Input className="w-12 h-8 text-center mx-auto" defaultValue={String(scoringRules?.pointsPerGrade.C ?? 20)} /></td>
                    <td className="text-center"><Input className="w-12 h-8 text-center mx-auto" defaultValue={String(scoringRules?.pointsPerGrade.D ?? 0)} /></td>
                    <td className="text-center"><Input className="w-12 h-8 text-center mx-auto" defaultValue={String(scoringRules?.pointsPerGrade.F ?? 0)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Bonus Rules */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Bonus Rules</CardTitle>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Rule
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {bonusRules.map((rule) => (
            <div key={rule.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-sm">{rule.name}</p>
                <p className="text-xs text-muted-foreground">{rule.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant={rule.multiplier ? 'secondary' : 'default'} className="text-xs">
                  {rule.multiplier ? `x${rule.multiplier}` : `+${rule.points} pts`}
                </Badge>
                <Switch checked={rule.isActive} />
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button onClick={handleSave}>
        <Save className="h-4 w-4 mr-2" />
        Save Scoring Rules
      </Button>
    </div>
  )
}


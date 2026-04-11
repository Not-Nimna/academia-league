'use client'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Input } from '@/app/leagues/components/ui/input'
import type { AssessmentWeight } from '@/lib/features/leagues/types'

interface BonusRulesCardProps {
  assessmentWeights: AssessmentWeight[]
  disabled?: boolean
  onAddRule: () => void
  onDeleteRule: (ruleId: string) => void
  onUpdateRule: (ruleId: string, updates: Partial<AssessmentWeight>) => void
}

function normalizeWholeWeight(value: string) {
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed)) {
    return 0
  }

  return Math.min(100, Math.max(0, parsed))
}

export function BonusRulesCard({
  assessmentWeights,
  disabled = false,
  onAddRule,
  onDeleteRule,
  onUpdateRule,
}: BonusRulesCardProps) {
  const totalWeight = assessmentWeights.reduce((sum, rule) => sum + rule.weight, 0)

  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
              Scoring Weight Distribution
            </CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Add and tune the assessment groups that contribute to each player&apos;s league score.
            </p>
          </div>
          <span className="rounded-full bg-[#f7f3ea] px-3 py-1 text-xs font-semibold text-slate-500">
            Total weight: {Math.round(totalWeight)}
          </span>
          <Button
            variant="link"
            onClick={onAddRule}
            disabled={disabled}
            className="h-auto p-0 text-sm font-semibold text-[#458bd1]"
          >
            <Plus className="h-4 w-4" />
            Add Rule
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5 px-5 py-4">
        {assessmentWeights.length === 0 ? (
          <p className="text-sm text-slate-500">Add assessment groups like assignments, midterms, or finals.</p>
        ) : (
          assessmentWeights.map((rule) => (
            <div
              key={rule.id}
              className="grid gap-3 rounded-[14px] bg-[#faf7f0] px-4 py-3 md:grid-cols-[minmax(0,1.3fr)_140px_auto]"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Assessment
                </label>
                <Input
                  value={rule.name}
                  disabled={disabled}
                  onChange={(event) => onUpdateRule(rule.id, {
                    name: event.target.value,
                    component: event.target.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                  })}
                  className="h-10 rounded-[10px] border-[#e5ddcf] bg-white text-sm shadow-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Weight Multiplier
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={rule.weight}
                  disabled={disabled}
                  onChange={(event) => onUpdateRule(rule.id, {
                    weight: normalizeWholeWeight(event.target.value),
                  })}
                  className="h-10 rounded-[10px] border-[#e5ddcf] bg-white text-sm shadow-none"
                />
              </div>

              <div className="flex items-end justify-end">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={disabled}
                  onClick={() => onDeleteRule(rule.id)}
                  className="rounded-full text-slate-400 hover:bg-white hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

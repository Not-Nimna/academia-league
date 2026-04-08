'use client'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import type { BonusRule } from '@/lib/features/leagues/types'

interface BonusRulesCardProps {
  bonusRules: BonusRule[]
  onAddRule: () => void
  onDeleteRule: (ruleId: string) => void
}

export function BonusRulesCard({
  bonusRules,
  onAddRule,
  onDeleteRule,
}: BonusRulesCardProps) {
  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
            Bonus Rules
          </CardTitle>
          <Button
            variant="link"
            onClick={onAddRule}
            className="h-auto p-0 text-sm font-semibold text-[#458bd1]"
          >
            <Plus className="h-4 w-4" />
            Add Rule
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5 px-5 py-4">
        {bonusRules.length === 0 ? (
          <p className="text-sm text-slate-500">Add your first bonus rule to reward league streaks.</p>
        ) : (
          bonusRules.map((rule) => (
            <div
              key={rule.id}
              className="flex flex-col gap-3 rounded-[14px] bg-[#faf7f0] px-4 py-3 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {rule.name}
                </p>
                <p className="text-sm text-slate-500">{rule.description}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {rule.multiplier ? `x${rule.multiplier}` : `+${rule.points} pts`}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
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

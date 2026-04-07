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
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-7 py-5">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
            Bonus Rules
          </CardTitle>
          <Button
            variant="link"
            onClick={onAddRule}
            className="h-auto p-0 text-lg font-semibold text-[#458bd1]"
          >
            <Plus className="h-4 w-4" />
            Add Rule
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 px-7 py-6">
        {bonusRules.length === 0 ? (
          <p className="text-lg text-slate-500">Add your first bonus rule to reward league streaks.</p>
        ) : (
          bonusRules.map((rule) => (
            <div
              key={rule.id}
              className="flex flex-col gap-4 rounded-[18px] bg-[#faf7f0] px-5 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
                  {rule.name}
                </p>
                <p className="text-lg text-slate-500">{rule.description}</p>
              </div>

              <div className="flex items-center gap-4">
                <span className="rounded-full bg-emerald-100 px-4 py-1.5 text-lg font-semibold text-emerald-700">
                  {rule.multiplier ? `x${rule.multiplier}` : `+${rule.points} pts`}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDeleteRule(rule.id)}
                  className="h-9 w-9 rounded-full text-slate-400 hover:bg-white hover:text-rose-500"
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

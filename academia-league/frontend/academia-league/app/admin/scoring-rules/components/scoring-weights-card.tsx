'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Slider } from '@/app/leagues/components/ui/slider'
import type { ScoringWeights } from '@/lib/features/leagues/types'

interface ScoringWeightsCardProps {
  weights: ScoringWeights
  onWeightChange: (value: number) => void
}

export function ScoringWeightsCard({
  weights,
  onWeightChange,
}: ScoringWeightsCardProps) {
  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
          League Grade Multiplier
        </CardTitle>
        <p className="text-sm text-slate-500">
          Apply one shared multiplier to the grade score across every course in this league.
          Use 5% weight steps, where 10% = 1.0x, 15% = 1.5x, and 25% = 2.5x.
        </p>
      </CardHeader>

      <CardContent className="space-y-4 px-5 py-5">
        <div className="rounded-[14px] bg-[#faf7f0] px-4 py-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-900">Multiplier</span>
            <span className="rounded-full bg-[#eaf2ff] px-3 py-1 text-sm font-semibold text-[#458bd1]">
              {weights.gradeMultiplier.toFixed(2)}x
            </span>
          </div>

          <Slider
            value={[weights.gradeMultiplier]}
            onValueChange={(values) => onWeightChange(values[0] ?? 1)}
            min={0.5}
            max={5}
            step={0.5}
            className="self-center"
          />

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>0.5x</span>
            <span>5% step increments</span>
            <span>5.0x</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

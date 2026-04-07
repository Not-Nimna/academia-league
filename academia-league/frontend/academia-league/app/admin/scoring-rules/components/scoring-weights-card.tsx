'use client'

import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Slider } from '@/app/leagues/components/ui/slider'
import type { ScoringWeights } from '@/lib/features/leagues/types'

interface ScoringWeightsCardProps {
  weights: ScoringWeights
  onWeightChange: (category: keyof ScoringWeights, value: number) => void
  onAddCategory: () => void
}

const categoryPalette = ['#458bd1', '#3675b2', '#5e9bd4', '#7fb5e0', '#a8cde9']

const categories: Array<{
  key: keyof ScoringWeights
  label: string
}> = [
  { key: 'exams', label: 'Exams' },
  { key: 'assignments', label: 'Assignments' },
  { key: 'projects', label: 'Projects' },
  { key: 'quizzes', label: 'Quizzes' },
  { key: 'participation', label: 'Participation' },
]

export function ScoringWeightsCard({
  weights,
  onWeightChange,
  onAddCategory,
}: ScoringWeightsCardProps) {
  const totalWeight = Object.values(weights).reduce((sum, value) => sum + value, 0)

  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-7 py-5">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
            Scoring Weight Distribution
          </CardTitle>
          <span
            className={`text-lg font-semibold ${totalWeight === 100 ? 'text-emerald-600' : 'text-rose-500'}`}
          >
            Total: {totalWeight}%
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 px-7 py-6">
        <div className="overflow-hidden rounded-[14px] bg-[#dbeaf5]">
          <div className="flex h-8 w-full">
            {categories.map((category, index) => (
              <div
                key={category.key}
                className="flex items-center justify-center text-sm font-semibold text-white"
                style={{
                  width: `${weights[category.key]}%`,
                  backgroundColor: categoryPalette[index],
                }}
              >
                {weights[category.key]}%
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {categories.map((category) => (
            <div
              key={category.key}
              className="grid gap-3 rounded-[18px] bg-[#faf7f0] px-4 py-3 md:grid-cols-[110px_1fr_auto_auto]"
            >
              <span className="self-center text-xl font-semibold tracking-[-0.02em] text-slate-900">
                {category.label}
              </span>
              <Slider
                value={[weights[category.key]]}
                onValueChange={(values) => onWeightChange(category.key, values[0] ?? 0)}
                max={100}
                step={5}
                className="self-center"
              />
              <span className="self-center text-xl font-semibold text-[#458bd1]">
                {weights[category.key]}%
              </span>
              <Button
                variant="ghost"
                size="icon"
                disabled
                className="h-9 w-9 self-center rounded-full text-slate-400"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <Button
          variant="link"
          onClick={onAddCategory}
          className="h-auto p-0 text-lg font-semibold text-[#458bd1]"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </CardContent>
    </Card>
  )
}

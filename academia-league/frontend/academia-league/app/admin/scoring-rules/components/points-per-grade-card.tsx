'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Input } from '@/app/leagues/components/ui/input'
import type { PointsPerGrade } from '@/lib/features/leagues/types'

interface PointsPerGradeCardProps {
  pointsPerGrade: PointsPerGrade
  disabled?: boolean
  onPointsChange: (grade: keyof PointsPerGrade, value: number) => void
}

const gradeRows: Array<keyof PointsPerGrade> = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F']

export function PointsPerGradeCard({
  pointsPerGrade,
  disabled = false,
  onPointsChange,
}: PointsPerGradeCardProps) {
  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
          Grade Score Table
        </CardTitle>
        <p className="text-sm text-slate-500">
          These values are shared across all courses in the league before the multiplier is applied.
        </p>
      </CardHeader>

      <CardContent className="px-0 py-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px]">
            <thead>
              <tr className="border-b border-[#efe8db]">
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-[0.12em] text-slate-500">
                  GRADE
                </th>
                <th className="px-5 py-3 text-right text-xs font-semibold tracking-[0.12em] text-slate-500">
                  GRADE SCORE
                </th>
              </tr>
            </thead>
            <tbody>
              {gradeRows.map((grade) => (
                <tr key={grade} className="border-b border-[#efe8db] last:border-b-0">
                  <td className="px-5 py-2.5 text-sm font-semibold text-slate-900">{grade}</td>
                  <td className="px-5 py-2.5">
                    <div className="flex justify-end">
                      <Input
                        type="number"
                        value={pointsPerGrade[grade]}
                        disabled={disabled}
                        onChange={(event) => onPointsChange(grade, Number(event.target.value) || 0)}
                        className="h-8 w-20 rounded-[10px] border-[#e5ddcf] bg-[#f7f3ea] text-right text-sm shadow-none"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

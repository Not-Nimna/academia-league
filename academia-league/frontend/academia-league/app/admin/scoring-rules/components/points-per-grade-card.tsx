'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Input } from '@/app/leagues/components/ui/input'
import type { PointsPerGrade } from '@/lib/features/leagues/types'

interface PointsPerGradeCardProps {
  pointsPerGrade: PointsPerGrade
  onPointsChange: (grade: keyof Pick<PointsPerGrade, 'A' | 'B' | 'C' | 'D' | 'F'>, value: number) => void
}

const gradeColumns = ['A', 'B', 'C', 'D', 'F'] as const
const categories = ['Exams', 'Assignments', 'Projects', 'Quizzes', 'Participation']

export function PointsPerGradeCard({
  pointsPerGrade,
  onPointsChange,
}: PointsPerGradeCardProps) {
  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-7 py-5">
        <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
          Points Per Grade
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0 py-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="border-b border-[#efe8db]">
                <th className="px-7 py-4 text-left text-sm font-semibold tracking-[0.12em] text-slate-500">
                  CATEGORY
                </th>
                {gradeColumns.map((grade) => (
                  <th
                    key={grade}
                    className="px-3 py-4 text-center text-sm font-semibold tracking-[0.12em] text-slate-500"
                  >
                    {grade}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category} className="border-b border-[#efe8db] last:border-b-0">
                  <td className="px-7 py-4 text-xl font-semibold tracking-[-0.02em] text-slate-900">
                    {category}
                  </td>
                  {gradeColumns.map((grade) => (
                    <td key={grade} className="px-3 py-4 text-center">
                      <Input
                        type="number"
                        value={pointsPerGrade[grade]}
                        onChange={(event) => onPointsChange(grade, Number(event.target.value) || 0)}
                        className="mx-auto h-10 w-16 rounded-[10px] border-[#e5ddcf] bg-[#f7f3ea] text-center text-lg shadow-none"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

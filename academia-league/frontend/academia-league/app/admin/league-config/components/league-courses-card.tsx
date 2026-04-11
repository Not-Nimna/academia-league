'use client'

import { Plus, X } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/app/leagues/components/ui/badge'
import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { CourseSearchField } from '@/app/leagues/components/ui/course-search-field'
import { normalizeCourseCode, normalizeCourseList } from '@/lib/features/courses/utils'

interface LeagueCoursesCardProps {
  courses: string[]
  disabled?: boolean
  onCoursesChange: (value: string[]) => void
}

function buildDisplayCourses(courses: string[]) {
  return courses.length > 0 ? courses : ['']
}

export function LeagueCoursesCard({
  courses,
  disabled = false,
  onCoursesChange,
}: LeagueCoursesCardProps) {
  const displayCourses = buildDisplayCourses(courses)
  const selectedCourseCount = normalizeCourseList(courses).length

  const updateCourse = (index: number, value: string) => {
    const nextCourse = value.trim()

    if (!nextCourse) {
      const nextCourses = displayCourses.map((entry, courseIndex) =>
        courseIndex === index ? value : entry,
      )
      onCoursesChange(nextCourses)
      return
    }

    const normalizedNextCourse = normalizeCourseCode(nextCourse)
    const isDuplicate = displayCourses.some(
      (entry, courseIndex) =>
        courseIndex !== index && normalizeCourseCode(entry) === normalizedNextCourse,
    )

    if (isDuplicate) {
      toast.error('That course is already added.')
      return
    }

    onCoursesChange(
      displayCourses.map((entry, courseIndex) =>
        courseIndex === index ? normalizedNextCourse : entry,
      ),
    )
  }

  const addCourse = () => {
    if (displayCourses.length >= 5) {
      return
    }

    onCoursesChange([...displayCourses, ''])
  }

  const removeCourse = (index: number) => {
    const nextCourses = displayCourses.filter((_, courseIndex) => courseIndex !== index)
    onCoursesChange(nextCourses.length > 0 ? nextCourses : [''])
  }

  return (
    <Card className="gap-0 rounded-[20px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="flex items-center justify-between gap-3 text-xl font-semibold tracking-tight text-slate-900">
          <span className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
              <Plus className="h-4 w-4" />
            </span>
            League Courses
          </span>
          <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">
            {selectedCourseCount} selected
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-4 px-5 py-4">
        <p className="text-sm text-slate-500">
          Members must share at least one of these courses to join.
        </p>

        <div className="space-y-3">
          {displayCourses.map((course, index) => (
            <div
              key={`league-course-${index}`}
              className={`grid min-w-0 gap-3 ${course.trim() ? 'md:grid-cols-[minmax(0,1fr)_110px]' : 'md:grid-cols-1'}`}
            >
              <CourseSearchField
                value={course}
                onChange={(value) => updateCourse(index, value)}
                placeholder="Search and add a course"
                disabled={disabled}
                inputClassName="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
              />

              {course.trim() ? (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 rounded-[12px] px-4"
                  disabled={disabled}
                  onClick={() => removeCourse(index)}
                >
                  <X className="mr-2 h-4 w-4" />
                  Remove
                </Button>
              ) : null}
            </div>
          ))}
        </div>

        {displayCourses.length < 5 ? (
          <Button
            type="button"
            variant="outline"
            className="mt-1 h-10 rounded-[12px] px-4"
            disabled={disabled}
            onClick={addCourse}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add another course
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

'use client'

import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Checkbox } from './checkbox'
import { Label } from './label'
import {
  CAPACITY_OPTIONS,
  COURSE_TAGS,
  LEAGUE_TYPES,
  SEMESTERS,
} from '../constants'
import type { LeagueFiltersProps } from '../types'

export function LeagueFilters({
  selectedSemesters,
  selectedTags,
  selectedCapacity,
  selectedTypes,
  onSemesterChange,
  onTagChange,
  onCapacityChange,
  onTypeChange,
}: LeagueFiltersProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Semester</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {SEMESTERS.map((semester) => (
            <div key={semester} className="flex items-center space-x-2">
              <Checkbox
                id={`semester-${semester}`}
                checked={selectedSemesters.includes(semester)}
                onCheckedChange={() => onSemesterChange(semester)}
              />
              <Label
                htmlFor={`semester-${semester}`}
                className="cursor-pointer text-sm font-normal"
              >
                {semester}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Course Tags</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {COURSE_TAGS.map((tag) => (
            <div key={tag} className="flex items-center space-x-2">
              <Checkbox
                id={`tag-${tag}`}
                checked={selectedTags.includes(tag)}
                onCheckedChange={() => onTagChange(tag)}
              />
              <Label
                htmlFor={`tag-${tag}`}
                className="cursor-pointer text-sm font-normal"
              >
                {tag}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Capacity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {CAPACITY_OPTIONS.map((capacity) => (
            <div key={capacity} className="flex items-center space-x-2">
              <Checkbox
                id={`capacity-${capacity}`}
                checked={selectedCapacity.includes(capacity)}
                onCheckedChange={() => onCapacityChange(capacity)}
              />
              <Label
                htmlFor={`capacity-${capacity}`}
                className="cursor-pointer text-sm font-normal"
              >
                {capacity}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">League Type</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {LEAGUE_TYPES.map((type) => (
            <div key={type} className="flex items-center space-x-2">
              <Checkbox
                id={`type-${type}`}
                checked={selectedTypes.includes(type)}
                onCheckedChange={() => onTypeChange(type)}
              />
              <Label
                htmlFor={`type-${type}`}
                className="cursor-pointer text-sm font-normal"
              >
                {type}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

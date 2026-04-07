'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Checkbox } from '@/app/leagues/components/ui/checkbox'
import { Label } from '@/app/leagues/components/ui/label'

interface LeagueFiltersProps {
  selectedSemesters: string[]
  selectedTags: string[]
  selectedCapacity: string[]
  selectedTypes: string[]
  onSemesterChange: (semester: string) => void
  onTagChange: (tag: string) => void
  onCapacityChange: (capacity: string) => void
  onTypeChange: (type: string) => void
}

const semesters = ['Spring 2025', 'Summer 2025', 'Fall 2024', 'Winter 2024', 'Past Semesters']
const courseTags = ['CS 301', 'CHEM 221', 'MATH 241', 'BIOL 110', 'MATH 240', 'PHYS 111']
const capacityOptions = ['< 50% Full', '50-80% Full', '> 80% Full']
const leagueTypes = ['Public (Anyone can join)', 'Invite Only', 'Department League']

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
          {semesters.map(semester => (
            <div key={semester} className="flex items-center space-x-2">
              <Checkbox
                id={`semester-${semester}`}
                checked={selectedSemesters.includes(semester)}
                onCheckedChange={() => onSemesterChange(semester)}
              />
              <Label 
                htmlFor={`semester-${semester}`} 
                className="text-sm font-normal cursor-pointer"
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
          {courseTags.map(tag => (
            <div key={tag} className="flex items-center space-x-2">
              <Checkbox
                id={`tag-${tag}`}
                checked={selectedTags.includes(tag)}
                onCheckedChange={() => onTagChange(tag)}
              />
              <Label 
                htmlFor={`tag-${tag}`} 
                className="text-sm font-normal cursor-pointer"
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
          {capacityOptions.map(capacity => (
            <div key={capacity} className="flex items-center space-x-2">
              <Checkbox
                id={`capacity-${capacity}`}
                checked={selectedCapacity.includes(capacity)}
                onCheckedChange={() => onCapacityChange(capacity)}
              />
              <Label 
                htmlFor={`capacity-${capacity}`} 
                className="text-sm font-normal cursor-pointer"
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
          {leagueTypes.map(type => (
            <div key={type} className="flex items-center space-x-2">
              <Checkbox
                id={`type-${type}`}
                checked={selectedTypes.includes(type)}
                onCheckedChange={() => onTypeChange(type)}
              />
              <Label 
                htmlFor={`type-${type}`} 
                className="text-sm font-normal cursor-pointer"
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

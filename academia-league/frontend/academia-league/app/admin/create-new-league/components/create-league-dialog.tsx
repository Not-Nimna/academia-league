'use client'

import { useState } from 'react'
import { CalendarDays, Check, Plus, Settings2 } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/app/leagues/components/ui/badge'
import { Button } from '@/app/leagues/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/leagues/components/ui/dialog'
import { Input } from '@/app/leagues/components/ui/input'
import { Label } from '@/app/leagues/components/ui/label'
import { Textarea } from '@/app/leagues/components/ui/textarea'
import { CourseSearchField } from '@/app/leagues/components/ui/course-search-field'

import type { League } from '@/lib/features/leagues/types'

interface CreateLeagueDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (league: Partial<League>) => Promise<League | null> | League | null | void
}

const INITIAL_FORM = {
  name: '',
  description: '',
  maxTeams: '20',
  seasonStart: '',
  seasonEnd: '',
  teamBudgetCap: '1000',
  courses: [''],
}

export function CreateLeagueDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateLeagueDialogProps) {
  const [showSuccess, setShowSuccess] = useState(false)
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const resetForm = () => {
    setFormData(INITIAL_FORM)
    setShowSuccess(false)
  }

  const handleCreate = async () => {
    setIsSubmitting(true)

    try {
      const result = await onSuccess?.({
        name: formData.name,
        description: formData.description,
        maxParticipants: Number(formData.maxTeams),
        seasonStart: formData.seasonStart,
        seasonEnd: formData.seasonEnd,
        teamBudgetCap: Number(formData.teamBudgetCap),
        courseTags: formData.courses.map((course) => course.trim()).filter(Boolean),
      })

      if (result === null) {
        return
      }

      setShowSuccess(true)
      toast.success(`Created ${formData.name}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create league')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm()
    }
    onOpenChange(nextOpen)
  }

  const selectedCourseCount = formData.courses.filter((course) => course.trim()).length

  if (showSuccess) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-sm rounded-[28px] border-[#ddd5c6] bg-white/96 p-7 text-center shadow-[0_32px_90px_-42px_rgba(15,23,42,0.35)] backdrop-blur">
          <div className="flex flex-col items-center py-3">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <Check className="h-7 w-7 text-emerald-600" />
            </div>
            <Badge className="mb-3 bg-sky-100 px-3 py-1 text-xs text-sky-700 hover:bg-sky-100">
              League Ready
            </Badge>
            <DialogTitle className="mb-2 text-xl tracking-tight">League created</DialogTitle>
            <DialogDescription className="text-sm leading-6">
              <span className="font-semibold text-slate-800">{formData.name}</span> is ready
              for invites, participants, and scoring setup.
            </DialogDescription>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button className="h-11 rounded-[16px] px-6" onClick={() => handleClose(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[88vh] max-w-[1120px] overflow-hidden rounded-[30px] border-[#ddd5c6] bg-[#faf8f4] p-0 shadow-[0_36px_100px_-48px_rgba(15,23,42,0.4)] backdrop-blur">
        <DialogHeader className="border-b border-[#efe8db] px-8 py-6">
          <DialogTitle className="text-[1.4rem] tracking-tight">Create league</DialogTitle>
          <DialogDescription className="text-sm leading-6">
            Start with the essentials here. You can fine-tune rules and configuration after creation.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto px-8 py-6">
          <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
            <section className="rounded-[24px] border border-[#e4ddd2] bg-white px-6 py-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="mb-5 flex items-center gap-3 border-b border-[#efe8db] pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                  <Settings2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[1.1rem] font-semibold tracking-tight text-slate-900">League Details</p>
                  <p className="text-sm text-slate-500">Set the basics and the courses this league is tied to.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="league-name" className="text-sm font-medium text-slate-500">
                    League Name
                  </Label>
                  <Input
                    id="league-name"
                    placeholder="ENSF 300 Product League"
                    className="h-12 rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                    value={formData.name}
                    onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-[200px_1fr]">
                  <div className="space-y-2">
                    <Label htmlFor="league-teams" className="text-sm font-medium text-slate-500">
                      Number of Teams
                    </Label>
                    <Input
                      id="league-teams"
                      type="number"
                      className="h-12 rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                      value={formData.maxTeams}
                      onChange={(event) => setFormData({ ...formData, maxTeams: event.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="league-description" className="text-sm font-medium text-slate-500">
                      Description
                    </Label>
                    <Textarea
                      id="league-description"
                      rows={3}
                      className="min-h-[104px] rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                      placeholder="A league for course-based fantasy team competition and leaderboard tracking."
                      value={formData.description}
                      onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                    />
                  </div>
                </div>

                <div className="rounded-[20px] border border-[#ece4d8] bg-[#fbf7f0] p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">League Courses</p>
                      <p className="text-xs text-slate-500">
                        Members must share at least one of these courses to join.
                      </p>
                    </div>
                    <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">
                      {selectedCourseCount} selected
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {formData.courses.map((course, index) => (
                      <div key={`course-${index}`} className="grid gap-3 md:grid-cols-[1fr_110px]">
                        <CourseSearchField
                          value={course}
                          onChange={(value) =>
                            setFormData((current) => ({
                              ...current,
                              courses: current.courses.map((entry, courseIndex) =>
                                courseIndex === index ? value : entry,
                              ),
                            }))
                          }
                          placeholder="Search and add a course"
                          inputClassName="h-12 rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          className="h-12 rounded-[16px] px-4"
                          onClick={() =>
                            setFormData((current) => ({
                              ...current,
                              courses:
                                current.courses.length === 1
                                  ? ['']
                                  : current.courses.filter((_, courseIndex) => courseIndex !== index),
                            }))
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>

                  {formData.courses.length < 5 ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-3 h-11 rounded-[16px] px-4"
                      onClick={() =>
                        setFormData((current) => ({
                          ...current,
                          courses: [...current.courses, ''],
                        }))
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add another course
                    </Button>
                  ) : null}
                </div>
              </div>
            </section>

            <section className="rounded-[24px] border border-[#e4ddd2] bg-white px-6 py-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="mb-5 flex items-center gap-3 border-b border-[#efe8db] pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[1.1rem] font-semibold tracking-tight text-slate-900">Season & Budget</p>
                  <p className="text-sm text-slate-500">Keep this lightweight. You can refine it after save.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="league-start" className="text-sm font-medium text-slate-500">
                      Season Start
                    </Label>
                    <Input
                      id="league-start"
                      type="date"
                      className="h-12 rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                      value={formData.seasonStart}
                      onChange={(event) => setFormData({ ...formData, seasonStart: event.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="league-end" className="text-sm font-medium text-slate-500">
                      Season End
                    </Label>
                    <Input
                      id="league-end"
                      type="date"
                      className="h-12 rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                      value={formData.seasonEnd}
                      onChange={(event) => setFormData({ ...formData, seasonEnd: event.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="league-budget" className="text-sm font-medium text-slate-500">
                    Team Budget Cap
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-slate-500">$</span>
                    <Input
                      id="league-budget"
                      type="number"
                      className="h-12 rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] pl-8 text-sm shadow-none"
                      value={formData.teamBudgetCap}
                      onChange={(event) => setFormData({ ...formData, teamBudgetCap: event.target.value })}
                    />
                  </div>
                </div>

                <div className="rounded-[18px] border border-[#e9e2d5] bg-[#f9f5ed] px-4 py-4 text-sm text-slate-700">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Quick Summary</p>
                  <div className="mt-3 space-y-2">
                    <p><span className="font-medium text-slate-900">Teams:</span> {formData.maxTeams || '20'}</p>
                    <p><span className="font-medium text-slate-900">Budget:</span> ${formData.teamBudgetCap || '1000'}</p>
                    <p><span className="font-medium text-slate-900">Courses:</span> {selectedCourseCount}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <DialogFooter className="border-t border-[#efe8db] px-8 py-4">
          <Button
            size="sm"
            variant="outline"
            className="h-11 rounded-[16px] px-5"
            onClick={() => handleClose(false)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            className="h-11 rounded-[16px] bg-[#458bd1] px-6 text-sm font-medium text-white hover:bg-[#3b7fbe]"
            onClick={() => void handleCreate()}
            disabled={!formData.name.trim() || formData.courses.every((course) => !course.trim()) || isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create league'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

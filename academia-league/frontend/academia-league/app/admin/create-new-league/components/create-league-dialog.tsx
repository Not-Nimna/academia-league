'use client'

import { useState } from 'react'
import { CalendarDays, Check, Settings2 } from 'lucide-react'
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
              for participants and admin setup.
            </DialogDescription>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button className="h-11 rounded-[16px] px-6" onClick={() => handleClose(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[85vh] max-w-[820px] overflow-hidden rounded-[28px] border-[#ddd5c6] bg-[#faf8f4] p-0 shadow-[0_36px_100px_-48px_rgba(15,23,42,0.4)] backdrop-blur">
        <DialogHeader className="border-b border-[#efe8db] px-6 py-5">
          <DialogTitle className="text-[1.35rem] tracking-tight">Create league</DialogTitle>
          <DialogDescription className="text-sm leading-6">
            Set up the basics, then manage the rest from league configuration.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-5">
          <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[20px] border border-[#e4ddd2] bg-white px-4 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="mb-4 flex items-center gap-2.5 border-b border-[#efe8db] pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                <Settings2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xl font-semibold tracking-tight text-slate-900">League Details</p>
                <p className="text-xs text-slate-500">Set the core details now, then refine the rest after creation.</p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="league-name" className="text-sm font-medium text-slate-500">
                  League Name
                </Label>
                <Input
                  id="league-name"
                  placeholder="Spring Scholars"
                  className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="league-capacity" className="text-sm font-medium text-slate-500">
                  Number of Teams
                </Label>
                <Input
                  id="league-capacity"
                  type="number"
                  placeholder="20"
                  className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.maxTeams}
                  onChange={(event) =>
                    setFormData({ ...formData, maxTeams: event.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="league-budget" className="text-sm font-medium text-slate-500">
                  Team Budget Cap
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-slate-500">
                    $
                  </span>
                <Input
                  id="league-budget"
                  type="number"
                  className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] pl-8 text-sm shadow-none"
                    placeholder="1000"
                    value={formData.teamBudgetCap}
                    onChange={(event) =>
                      setFormData({ ...formData, teamBudgetCap: event.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="league-start" className="text-sm font-medium text-slate-500">
                  Season Start
                </Label>
                <Input
                  id="league-start"
                  type="date"
                  className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.seasonStart}
                  onChange={(event) =>
                    setFormData({ ...formData, seasonStart: event.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="league-end" className="text-sm font-medium text-slate-500">
                  Season End
                </Label>
                <Input
                  id="league-end"
                  type="date"
                  className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.seasonEnd}
                  onChange={(event) =>
                    setFormData({ ...formData, seasonEnd: event.target.value })
                  }
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="league-description" className="text-sm font-medium text-slate-500">
                  Description
                </Label>
                <Textarea
                  id="league-description"
                  rows={2}
                  className="min-h-[84px] rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  placeholder="A semester-long league for collaborative competition and academic bragging rights."
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({ ...formData, description: event.target.value })
                  }
                />
              </div>

              <div className="space-y-3 md:col-span-2">
                <div className="flex items-center gap-2.5 pt-1">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold tracking-tight text-slate-900">League Courses</p>
                    <p className="text-xs text-slate-500">Pick the courses participants must share to request access.</p>
                  </div>
                </div>

                {formData.courses.map((course, index) => (
                  <div key={`course-${index}`} className="flex items-center gap-3">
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
                      className="flex-1"
                      inputClassName="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="h-10 rounded-[12px] px-3"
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

                {formData.courses.length < 3 ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 rounded-[12px] px-4"
                    onClick={() =>
                      setFormData((current) => ({
                        ...current,
                        courses: [...current.courses, ''],
                      }))
                    }
                  >
                    Add another course
                  </Button>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-[20px] border border-[#e4ddd2] bg-white px-4 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="mb-4 flex items-center gap-2.5 border-b border-[#efe8db] pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                <CalendarDays className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xl font-semibold tracking-tight text-slate-900">Season &amp; Budget</p>
                <p className="text-xs text-slate-500">These can still be refined from league config later.</p>
              </div>
            </div>

            <div className="grid gap-3">
              <div className="space-y-2">
                <Label htmlFor="league-start" className="text-sm font-medium text-slate-500">
                  Season Start
                </Label>
                <Input
                  id="league-start"
                  type="date"
                  className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.seasonStart}
                  onChange={(event) =>
                    setFormData({ ...formData, seasonStart: event.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="league-end" className="text-sm font-medium text-slate-500">
                  Season End
                </Label>
                <Input
                  id="league-end"
                  type="date"
                  className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.seasonEnd}
                  onChange={(event) =>
                    setFormData({ ...formData, seasonEnd: event.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="league-budget" className="text-sm font-medium text-slate-500">
                  Team Budget Cap
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-slate-500">
                    $
                  </span>
                  <Input
                    id="league-budget"
                    type="number"
                    className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] pl-8 text-sm shadow-none"
                    placeholder="1000"
                    value={formData.teamBudgetCap}
                    onChange={(event) =>
                      setFormData({ ...formData, teamBudgetCap: event.target.value })
                    }
                  />
                </div>
              </div>

              <div className="rounded-[14px] border border-[#e9e2d5] bg-[#f9f5ed] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Quick Summary
                </p>
                <div className="mt-2 space-y-1.5 text-sm text-slate-700">
                  <p><span className="font-medium text-slate-900">Teams:</span> {formData.maxTeams || '20'}</p>
                  <p><span className="font-medium text-slate-900">Budget:</span> ${formData.teamBudgetCap || '1000'}</p>
                  <p><span className="font-medium text-slate-900">Courses:</span> {formData.courses.filter(Boolean).length || 0}</p>
                </div>
              </div>
            </div>
          </section>
          </div>
        </div>

        <DialogFooter className="border-t border-[#efe8db] px-6 py-4">
          <Button size="sm" variant="outline" className="h-11 rounded-[16px] px-5" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            className="h-11 rounded-[16px] bg-[#458bd1] px-6 text-sm font-medium text-white hover:bg-[#3b7fbe]"
            onClick={() => void handleCreate()}
            disabled={!formData.name.trim() || formData.courses.every((course) => !course.trim()) || isSubmitting}
          >
            Create league
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

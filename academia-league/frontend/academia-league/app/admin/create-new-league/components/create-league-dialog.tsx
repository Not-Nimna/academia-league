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

import type { League } from '@/lib/features/leagues/types'

interface CreateLeagueDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (league: Partial<League>) => void
}

const INITIAL_FORM = {
  name: '',
  description: '',
  maxParticipants: '20',
  seasonStart: '',
  seasonEnd: '',
  teamBudgetCap: '1000',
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
        maxParticipants: Number(formData.maxParticipants),
        seasonStart: formData.seasonStart,
        seasonEnd: formData.seasonEnd,
        teamBudgetCap: Number(formData.teamBudgetCap),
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
      <DialogContent className="max-w-[760px] overflow-hidden rounded-[30px] border-[#ddd5c6] bg-[#faf8f4] p-0 shadow-[0_36px_100px_-48px_rgba(15,23,42,0.4)] backdrop-blur">
        <DialogHeader className="border-b border-[#efe8db] px-7 py-6">
          <DialogTitle className="text-[1.35rem] tracking-tight">Create league</DialogTitle>
          <DialogDescription className="text-sm leading-6">
            Set up the basics, then manage the rest from league configuration.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 px-7 py-6">
          <section className="rounded-[22px] border border-[#e4ddd2] bg-white px-5 py-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                <Settings2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-lg font-semibold tracking-tight text-slate-900">League details</p>
                <p className="text-xs text-slate-500">Name it, describe it, and set the member cap.</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="league-name" className="text-sm font-medium text-slate-500">
                  League Name
                </Label>
                <Input
                  id="league-name"
                  placeholder="Spring Scholars"
                  className="h-11 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="league-capacity" className="text-sm font-medium text-slate-500">
                  Max Participants
                </Label>
                <Input
                  id="league-capacity"
                  type="number"
                  placeholder="20"
                  className="h-11 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  value={formData.maxParticipants}
                  onChange={(event) =>
                    setFormData({ ...formData, maxParticipants: event.target.value })
                  }
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="league-description" className="text-sm font-medium text-slate-500">
                  Description
                </Label>
                <Textarea
                  id="league-description"
                  rows={3}
                  className="min-h-[96px] rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  placeholder="A semester-long league for collaborative competition and academic bragging rights."
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({ ...formData, description: event.target.value })
                  }
                />
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-[#e4ddd2] bg-white px-5 py-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                <CalendarDays className="h-4 w-4" />
              </span>
              <div>
                <p className="text-lg font-semibold tracking-tight text-slate-900">Season and budget</p>
                <p className="text-xs text-slate-500">These can still be refined from league config later.</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="league-start" className="text-sm font-medium text-slate-500">
                  Season Start
                </Label>
                <Input
                  id="league-start"
                  type="date"
                  className="h-11 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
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
                  className="h-11 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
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
                    className="h-11 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] pl-8 text-sm shadow-none"
                    placeholder="1000"
                    value={formData.teamBudgetCap}
                    onChange={(event) =>
                      setFormData({ ...formData, teamBudgetCap: event.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        <DialogFooter className="border-t border-[#efe8db] px-7 py-4">
          <Button size="sm" variant="outline" className="h-11 rounded-[16px] px-5" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            className="h-11 rounded-[16px] bg-[#458bd1] px-6 text-sm font-medium text-white hover:bg-[#3b7fbe]"
            onClick={() => void handleCreate()}
            disabled={!formData.name.trim() || isSubmitting}
          >
            Create league
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

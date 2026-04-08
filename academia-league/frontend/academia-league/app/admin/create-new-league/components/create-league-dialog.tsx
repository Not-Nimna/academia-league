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
        <DialogContent className="max-w-sm border-slate-200/80 bg-white/95 text-center backdrop-blur">
          <div className="flex flex-col items-center py-4">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
              <Check className="h-6 w-6 text-emerald-600" />
            </div>
            <Badge className="mb-2 bg-sky-100 text-xs text-sky-700 hover:bg-sky-100">
              League Ready
            </Badge>
            <DialogTitle className="mb-1 text-lg">League created</DialogTitle>
            <DialogDescription className="text-sm">
              <span className="font-semibold text-slate-800">{formData.name}</span> is ready
              for participants and admin setup.
            </DialogDescription>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button onClick={() => handleClose(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl border-[#e4ddd2] bg-[#faf8f4] backdrop-blur">
        <DialogHeader className="border-b border-[#efe8db] pb-4">
          <DialogTitle className="text-lg">Create league</DialogTitle>
          <DialogDescription className="text-sm">
            Set up the basics, then manage the rest from league configuration.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-1 md:grid-cols-2">
          <section className="gap-0 rounded-[20px] border border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2.5 border-b border-[#efe8db] px-5 py-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                <Settings2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xl font-semibold tracking-tight text-slate-900">League Details</p>
                <p className="text-xs text-slate-500">Name the league and set the member cap.</p>
              </div>
            </div>

            <div className="grid gap-4 px-5 py-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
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
                    Max Participants
                  </Label>
                  <Input
                    id="league-capacity"
                    type="number"
                    placeholder="20"
                    className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                    value={formData.maxParticipants}
                    onChange={(event) =>
                      setFormData({ ...formData, maxParticipants: event.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="league-description" className="text-sm font-medium text-slate-500">
                  Description
                </Label>
                <Textarea
                  id="league-description"
                  rows={4}
                  className="min-h-[112px] rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
                  placeholder="A semester-long league for collaborative competition and academic bragging rights."
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({ ...formData, description: event.target.value })
                  }
                />
              </div>
            </div>
          </section>

          <section className="gap-0 rounded-[20px] border border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2.5 border-b border-[#efe8db] px-5 py-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
                <CalendarDays className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xl font-semibold tracking-tight text-slate-900">Season &amp; Budget</p>
                <p className="text-xs text-slate-500">Season dates and cap can be refined later.</p>
              </div>
            </div>

            <div className="grid gap-4 px-5 py-4">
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
            </div>
          </section>
        </div>

        <DialogFooter className="border-t border-[#efe8db] pt-4">
          <Button size="sm" variant="outline" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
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

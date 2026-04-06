'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from './badge'
import { Button } from './button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog'
import { Input } from './input'
import { Label } from './label'
import { Textarea } from './textarea'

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

  const resetForm = () => {
    setFormData(INITIAL_FORM)
    setShowSuccess(false)
  }

  const handleCreate = () => {
    setShowSuccess(true)
    onSuccess?.(formData as unknown as Partial<League>)
    toast.success(`Created ${formData.name}`)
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
        <DialogContent className="max-w-md border-slate-200/80 bg-white/95 text-center backdrop-blur">
          <div className="flex flex-col items-center py-5">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <Check className="h-8 w-8 text-emerald-600" />
            </div>
            <Badge className="mb-3 bg-sky-100 text-sky-700 hover:bg-sky-100">
              League Ready
            </Badge>
            <DialogTitle className="mb-2 text-xl">Standalone league created</DialogTitle>
            <DialogDescription>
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
      <DialogContent className="max-w-2xl border-slate-200/80 bg-white/95 backdrop-blur">
        <DialogHeader>
          <DialogTitle>Create a standalone league</DialogTitle>
          <DialogDescription>
            Capture the basics here. This dialog stays inside the leagues module and no longer
            depends on shared app components.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4 md:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
            <div>
              <p className="text-sm font-semibold text-slate-900">League details</p>
              <p className="text-sm text-slate-500">
                Name the league and set the member cap.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="league-name">League name</Label>
                <Input
                  id="league-name"
                  placeholder="Spring Scholars"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="league-capacity">Max participants</Label>
                <Input
                  id="league-capacity"
                  type="number"
                  placeholder="20"
                  value={formData.maxParticipants}
                  onChange={(event) =>
                    setFormData({ ...formData, maxParticipants: event.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-description">Description</Label>
              <Textarea
                id="league-description"
                rows={4}
                placeholder="A semester-long league for collaborative competition and academic bragging rights."
                value={formData.description}
                onChange={(event) =>
                  setFormData({ ...formData, description: event.target.value })
                }
              />
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-sky-200 bg-sky-50/80 p-5">
            <div>
              <p className="text-sm font-semibold text-slate-900">Schedule and budget</p>
              <p className="text-sm text-slate-500">
                Keep the timeline and cap local to this module.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-start">Season start</Label>
              <Input
                id="league-start"
                type="date"
                value={formData.seasonStart}
                onChange={(event) =>
                  setFormData({ ...formData, seasonStart: event.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-end">Season end</Label>
              <Input
                id="league-end"
                type="date"
                value={formData.seasonEnd}
                onChange={(event) =>
                  setFormData({ ...formData, seasonEnd: event.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-budget">Team budget cap</Label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-400">
                  $
                </span>
                <Input
                  id="league-budget"
                  type="number"
                  className="pl-7"
                  placeholder="1000"
                  value={formData.teamBudgetCap}
                  onChange={(event) =>
                    setFormData({ ...formData, teamBudgetCap: event.target.value })
                  }
                />
              </div>
            </div>
          </section>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!formData.name.trim()}>
            Create league
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


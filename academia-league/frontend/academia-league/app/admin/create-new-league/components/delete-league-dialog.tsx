'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'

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

interface DeleteLeagueDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  leagueName: string
  onConfirm: () => void | Promise<void>
}

export function DeleteLeagueDialog({
  open,
  onOpenChange,
  leagueName,
  onConfirm,
}: DeleteLeagueDialogProps) {
  const [confirmName, setConfirmName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isValid = confirmName === leagueName

  const handleDelete = async () => {
    setIsSubmitting(true)

    try {
      await onConfirm()
      toast.success(`League "${leagueName}" deleted`)
      setConfirmName('')
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not delete league')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 text-destructive">
            <div className="rounded-full bg-destructive/10 p-2">
              <Trash2 className="h-5 w-5" />
            </div>
            <DialogTitle>Delete League Permanently?</DialogTitle>
          </div>
          <DialogDescription>
            This will permanently remove all data. Type the league name to
            confirm:
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="font-medium">{leagueName}</Label>
            <Input
              placeholder={leagueName}
              value={confirmName}
              onChange={(event) => setConfirmName(event.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => void handleDelete()}
            disabled={!isValid || isSubmitting}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Deleting...' : 'Delete Permanently'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

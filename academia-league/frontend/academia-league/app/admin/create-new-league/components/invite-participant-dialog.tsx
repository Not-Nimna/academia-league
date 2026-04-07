'use client'

import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/app/leagues/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/leagues/components/ui/dialog'
import { Input } from '@/app/leagues/components/ui/input'
import { Label } from '@/app/leagues/components/ui/label'

interface InviteParticipantDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (data: { fullName: string; email: string }) => void
}

export function InviteParticipantDialog({
  open,
  onOpenChange,
  onSuccess,
}: InviteParticipantDialogProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInvite = async () => {
    setIsSubmitting(true)

    try {
      await onSuccess?.(formData)
      toast.success(`Invitation sent to ${formData.email}`)
      setFormData({ fullName: '', email: '' })
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not send invitation')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite Participant</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="participant-full-name">Full Name</Label>
            <Input
              id="participant-full-name"
              placeholder="John Doe"
              value={formData.fullName}
              onChange={(event) =>
                setFormData({ ...formData, fullName: event.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="participant-email">Email Address</Label>
            <Input
              id="participant-email"
              type="email"
              placeholder="john.doe@ucalgary.ca"
              value={formData.email}
              onChange={(event) =>
                setFormData({ ...formData, email: event.target.value })
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={() => void handleInvite()}
            disabled={!formData.fullName || !formData.email || isSubmitting}
          >
            <UserPlus className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Sending...' : 'Send Invitation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

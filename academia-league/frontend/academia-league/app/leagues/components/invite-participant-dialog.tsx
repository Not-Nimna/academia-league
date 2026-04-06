'use client'

import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from './button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './dialog'
import { Input } from './input'
import { Label } from './label'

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

  const handleInvite = () => {
    onSuccess?.(formData)
    toast.success(`Invitation sent to ${formData.email}`)
    setFormData({ fullName: '', email: '' })
    onOpenChange(false)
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
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleInvite}
            disabled={!formData.fullName || !formData.email}
          >
            <UserPlus className="mr-2 h-4 w-4" />
            Send Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


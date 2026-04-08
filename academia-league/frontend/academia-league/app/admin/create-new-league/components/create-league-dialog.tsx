"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Button } from "@/app/leagues/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/app/leagues/components/ui/dialog";
import { Input } from "@/app/leagues/components/ui/input";
import { Label } from "@/app/leagues/components/ui/label";
import { Textarea } from "@/app/leagues/components/ui/textarea";

import type { League } from "@/lib/features/leagues/types";

interface CreateLeagueDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (league: Partial<League>) => void;
}

const INITIAL_FORM = {
  name: "",
  description: "",
  maxParticipants: "20",
  seasonStart: "",
  seasonEnd: "",
  teamBudgetCap: "1000",
};

export function CreateLeagueDialog({ open, onOpenChange, onSuccess }: CreateLeagueDialogProps) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setShowSuccess(false);
  };

  const handleCreate = async () => {
    setIsSubmitting(true);

    try {
      const result = await onSuccess?.({
        name: formData.name,
        description: formData.description,
        maxParticipants: Number(formData.maxParticipants),
        seasonStart: formData.seasonStart,
        seasonEnd: formData.seasonEnd,
        teamBudgetCap: Number(formData.teamBudgetCap),
      });

      if (result === null) {
        return;
      }

      setShowSuccess(true);
      toast.success(`Created ${formData.name}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm();
    }
    onOpenChange(nextOpen);
  };

  if (showSuccess) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-lg rounded-[28px] border-slate-200/80 bg-white/96 p-8 text-center shadow-[0_36px_100px_-44px_rgba(15,23,42,0.45)] backdrop-blur">
          <div className="flex flex-col items-center py-5">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <Check className="h-8 w-8 text-emerald-600" />
            </div>
            <Badge className="mb-3 bg-sky-100 text-sky-700 hover:bg-sky-100">League Ready</Badge>
            <DialogTitle className="mb-2 text-xl">Standalone league created</DialogTitle>
            <DialogDescription>
              <span className="font-semibold text-slate-800">{formData.name}</span> is ready for participants and admin setup.
            </DialogDescription>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button onClick={() => handleClose(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[calc(100vh-2rem)] !w-[min(96vw,1320px)] !max-w-[1320px] sm:!max-w-[1320px] overflow-y-auto rounded-[30px] border-slate-200/80 bg-white/96 p-0 shadow-[0_40px_110px_-50px_rgba(15,23,42,0.48)] backdrop-blur">
        <DialogHeader className="gap-3 border-b border-slate-200/70 px-8 py-7 sm:px-10">
          <DialogTitle className="text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-[2.35rem]">Create a standalone league</DialogTitle>
          <DialogDescription className="max-w-3xl text-base leading-8 text-slate-500 sm:text-lg">Capture the core league details here. This workspace lets you set the schedule, member cap, and budget before inviting participants.</DialogDescription>
        </DialogHeader>

        <div className="grid items-start gap-6 px-6 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] lg:px-10">
          <section className="min-w-0 flex h-full flex-col gap-6 rounded-[26px] border border-slate-200 bg-slate-50/75 p-7">
            <div>
              <p className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">League details</p>
              <p className="mt-2 text-base leading-7 text-slate-500">Name the league and set the member cap.</p>
            </div>

            <div className="grid gap-5">
              <div className="space-y-2">
                <Label htmlFor="league-name" className="text-base font-semibold text-slate-800">
                  League name
                </Label>
                <Input id="league-name" className="h-14 rounded-2xl border-slate-200 bg-white px-5 text-lg shadow-sm" placeholder="Spring Scholars" value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="league-capacity" className="text-base font-semibold text-slate-800">
                  Max participants
                </Label>
                <Input
                  id="league-capacity"
                  type="number"
                  className="h-14 rounded-2xl border-slate-200 bg-white px-5 text-lg shadow-sm"
                  placeholder="20"
                  value={formData.maxParticipants}
                  onChange={(event) => setFormData({ ...formData, maxParticipants: event.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-description" className="text-base font-semibold text-slate-800">
                Description
              </Label>
              <Textarea
                id="league-description"
                rows={5}
                className="min-h-[210px] rounded-2xl border-slate-200 bg-white px-5 py-4 text-lg leading-8 shadow-sm"
                placeholder="A semester-long league for collaborative competition and academic bragging rights."
                value={formData.description}
                onChange={(event) => setFormData({ ...formData, description: event.target.value })}
              />
            </div>
          </section>

          <section className="min-w-0 flex h-full flex-col gap-6 rounded-[26px] border border-sky-200 bg-sky-50/80 p-7">
            <div>
              <p className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">Schedule and budget</p>
              <p className="mt-2 text-base leading-7 text-slate-500">Set the timeline and budget before launch.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-start" className="text-base font-semibold text-slate-800">
                Season start
              </Label>
              <Input id="league-start" type="date" className="h-14 rounded-2xl border-slate-200 bg-white px-5 text-lg shadow-sm" value={formData.seasonStart} onChange={(event) => setFormData({ ...formData, seasonStart: event.target.value })} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-end" className="text-base font-semibold text-slate-800">
                Season end
              </Label>
              <Input id="league-end" type="date" className="h-14 rounded-2xl border-slate-200 bg-white px-5 text-lg shadow-sm" value={formData.seasonEnd} onChange={(event) => setFormData({ ...formData, seasonEnd: event.target.value })} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-budget" className="text-base font-semibold text-slate-800">
                Team budget cap
              </Label>
              <div className="relative">
                <span className="absolute top-1/2 left-5 -translate-y-1/2 text-lg text-slate-400">$</span>
                <Input
                  id="league-budget"
                  type="number"
                  className="h-14 rounded-2xl border-slate-200 bg-white pl-10 pr-5 text-lg shadow-sm"
                  placeholder="1000"
                  value={formData.teamBudgetCap}
                  onChange={(event) => setFormData({ ...formData, teamBudgetCap: event.target.value })}
                />
              </div>
            </div>
          </section>
        </div>

        <DialogFooter className="border-t border-slate-200/70 px-6 py-6 sm:px-8 lg:px-10 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-xl text-sm leading-6 text-slate-500">The league will open in the admin workspace as soon as it is created.</p>
          <div className="flex w-full flex-col-reverse gap-3 sm:w-full sm:flex-row sm:justify-end lg:w-auto">
            <Button variant="outline" className="h-13 rounded-2xl px-7 text-lg sm:min-w-[160px]" onClick={() => handleClose(false)}>
              Cancel
            </Button>
            <Button className="h-13 rounded-2xl bg-[#76b5e7] px-8 text-lg font-semibold text-white hover:bg-[#62a5db] sm:min-w-[190px]" onClick={() => void handleCreate()} disabled={!formData.name.trim() || isSubmitting}>
              Create league
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

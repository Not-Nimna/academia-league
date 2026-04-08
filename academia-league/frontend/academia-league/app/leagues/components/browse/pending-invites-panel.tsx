"use client";

import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import type { PendingLeagueInvite } from "@/lib/features/leagues";

export function PendingInvitesPanel({
  invites,
  onAccept,
  onAcceptAll,
  onDecline,
  onDeclineAll,
}: Readonly<{
  invites: PendingLeagueInvite[];
  onAccept: (inviteId: string) => void;
  onAcceptAll: () => void;
  onDecline: (inviteId: string) => void;
  onDeclineAll: () => void;
}>) {
  return (
    <Card className="rounded-[28px] border-sky-200 bg-sky-50/80 py-0 shadow-[0_24px_70px_-42px_rgba(69,139,209,0.28)]">
      <CardHeader className="border-b border-sky-200/70 px-6 py-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="text-[1.55rem] tracking-[-0.04em] text-sky-500">
              Pending league invites
            </CardTitle>
            <span className="text-sm text-sky-300">{invites.length}</span>
          </div>
          <div className="flex flex-wrap gap-3 text-sm font-medium">
            <button className="text-slate-700 underline-offset-4 hover:underline" onClick={onAcceptAll} type="button">
              Accept all
            </button>
            <button className="text-slate-500 underline-offset-4 hover:underline" onClick={onDeclineAll} type="button">
              Decline all
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-5 py-5">
        <div className="grid gap-4 lg:grid-cols-2">
          {invites.map((invite) => (
            <div
              key={invite.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#ddd5c6] bg-white px-4 py-4 shadow-sm"
            >
              <div>
                <p className="text-lg font-semibold text-slate-800">{invite.leagueName}</p>
                <p className="text-sm text-slate-500">{invite.inviteCount} members</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  className="rounded-full border-[#ddd5c6] text-slate-600 hover:bg-slate-50"
                  onClick={() => onDecline(invite.id)}
                  type="button"
                  variant="outline"
                >
                  Decline
                </Button>
                <Button
                  className="rounded-full bg-[#458bd1] text-white hover:bg-[#3b7fbe]"
                  onClick={() => onAccept(invite.id)}
                  type="button"
                >
                  Join
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

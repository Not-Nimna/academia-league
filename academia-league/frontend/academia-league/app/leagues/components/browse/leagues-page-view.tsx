"use client";

import { Search } from "lucide-react";

import { LeagueCard } from "./league-card";
import { LeagueFiltersSidebar } from "./league-filters-sidebar";
import { PendingInvitesPanel } from "./pending-invites-panel";
import { Button } from "@/app/leagues/components/ui/button";
import { Input } from "@/app/leagues/components/ui/input";
import { useLeaguesBrowseState } from "@/lib/features/leagues";

export function LeaguesPageView() {
  const {
    isLoading,
    filters,
    leagues,
    pendingInvites,
    setSearch,
    toggleFilter,
    clearFilters,
    acceptInvite,
    declineInvite,
    acceptAllInvites,
    declineAllInvites,
  } = useLeaguesBrowseState();

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center">
        <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white/92 px-5 py-3 shadow-sm">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          <span className="text-sm font-medium text-slate-600">Loading leagues...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
      <LeagueFiltersSidebar
        filters={filters}
        onClear={clearFilters}
        onToggleFilter={toggleFilter}
      />

      <div className="space-y-6">
        <div className="rounded-[28px] border border-[#ddd5c6] bg-white/92 p-4 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.22)]">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="h-12 rounded-[18px] border-[#ddd5c6] bg-white pl-11 text-base shadow-sm"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search leagues by name, course tag, or semester"
                value={filters.search}
              />
            </div>
            <Button
              className="h-12 rounded-[18px] bg-[#458bd1] px-5 text-base text-white hover:bg-[#3b7fbe]"
              onClick={clearFilters}
              type="button"
            >
              Clear
            </Button>
          </div>
        </div>

        {pendingInvites.length > 0 ? (
          <PendingInvitesPanel
            invites={pendingInvites}
            onAccept={acceptInvite}
            onAcceptAll={acceptAllInvites}
            onDecline={declineInvite}
            onDeclineAll={declineAllInvites}
          />
        ) : null}

        <div className="space-y-5">
          {leagues.map((league) => (
            <LeagueCard key={league.id} league={league} />
          ))}
          {leagues.length === 0 ? (
            <div className="rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-12 text-center text-slate-500 shadow-sm">
              No leagues match the current search or filters.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

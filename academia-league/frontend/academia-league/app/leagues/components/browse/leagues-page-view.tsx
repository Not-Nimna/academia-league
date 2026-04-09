"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Settings2, Shield, Users } from "lucide-react";

import { CreateLeagueDialog } from "@/app/admin/create-new-league/components/create-league-dialog";
import { Button } from "@/app/leagues/components/ui/button";
import { Input } from "@/app/leagues/components/ui/input";
import { persistSelectedAdminLeagueId } from "@/lib/features/admin/hooks";
import {
  LEAGUES_API,
  LEAGUES_SESSION_UPDATED_EVENT,
  readLeaguesAuthSession,
} from "@/lib/features/leagues/api";
import type { League } from "@/lib/features/leagues/types";

import { LeagueCard } from "./league-card";
import { LeagueFiltersSidebar } from "./league-filters-sidebar";
import { PendingInvitesPanel } from "./pending-invites-panel";
import { useLeaguesBrowseState } from "@/lib/features/leagues";

const ADMIN_CREATE_LEAGUE_BUTTON_CLASSNAME =
  "h-11 rounded-[16px] bg-[#458bd1] px-5 text-sm font-medium text-white hover:bg-[#3b7fbe]";

function AdminLeaguesView() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [showCreateLeagueDialog, setShowCreateLeagueDialog] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadLeagues() {
      setIsLoading(true);

      try {
        const nextLeagues = await LEAGUES_API.getLeagues();

        if (!cancelled) {
          setLeagues(nextLeagues);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadLeagues();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenLeague = (leagueId: string) => {
    persistSelectedAdminLeagueId(leagueId);
    router.push("/admin/league-config");
  };

  const handleLeagueCreated = async (draft: Partial<League>) => {
    const createdLeague = await LEAGUES_API.createLeague(draft);
    setLeagues((current) => [createdLeague, ...current]);
    persistSelectedAdminLeagueId(createdLeague.id);
    router.push("/admin/league-config");
    return createdLeague;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center">
        <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white/92 px-5 py-3 shadow-sm">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          <span className="text-sm font-medium text-slate-600">Loading managed leagues...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-[28px] border border-[#ddd5c6] bg-white/92 p-6 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.22)] lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-700">
              <Shield className="h-3.5 w-3.5" />
              Admin view
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My leagues</h1>
            <p className="max-w-2xl text-sm text-slate-500">
              Select a league you manage to open the admin controls, or create a new one.
            </p>
          </div>

          <Button
            className={ADMIN_CREATE_LEAGUE_BUTTON_CLASSNAME}
            onClick={() => setShowCreateLeagueDialog(true)}
            type="button"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create league
          </Button>
        </div>

        {leagues.length === 0 ? (
          <div className="rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-12 text-center shadow-sm">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              No leagues yet
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
              Create your first league to start inviting participants and managing scoring,
              drafting, and verification.
            </p>
            <Button
              className={`mt-5 ${ADMIN_CREATE_LEAGUE_BUTTON_CLASSNAME}`}
              onClick={() => setShowCreateLeagueDialog(true)}
              type="button"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create your first league
            </Button>
          </div>
        ) : (
          <div className="grid gap-5">
            {leagues.map((league) => (
              <button
                key={league.id}
                className="rounded-[28px] border border-[#ddd5c6] bg-white/94 p-6 text-left shadow-[0_24px_70px_-40px_rgba(15,23,42,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_28px_75px_-42px_rgba(15,23,42,0.26)]"
                onClick={() => handleOpenLeague(league.id)}
                type="button"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                        <Settings2 className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                          {league.name}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">{league.description}</p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
                        <Users className="h-4 w-4" />
                        {league.currentParticipants}/{league.maxParticipants} members
                      </span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-medium text-emerald-700">
                        {league.status}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1">
                        {league.semester}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <span className="text-sm font-medium text-sky-600">Open admin controls</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <CreateLeagueDialog
        open={showCreateLeagueDialog}
        onOpenChange={setShowCreateLeagueDialog}
        onSuccess={handleLeagueCreated}
      />
    </>
  );
}

function ParticipantLeaguesView({
  enrolledCourses,
}: Readonly<{
  enrolledCourses: string[];
}>) {
  const {
    isLoading,
    availableCourseTags,
    filters,
    leagues,
    pendingInvites,
    setSearch,
    toggleFilter,
    clearFilters,
    requestJoinLeague,
    acceptInvite,
    declineInvite,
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
        availableCourseTags={enrolledCourses.length > 0 ? enrolledCourses : availableCourseTags}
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
            onDecline={declineInvite}
          />
        ) : null}

        <div className="space-y-5">
          {leagues.map((league) => (
            <LeagueCard
              key={league.id}
              league={league}
              onJoinLeague={(nextLeague) => void requestJoinLeague(nextLeague.id)}
            />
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

export function LeaguesPageView() {
  const [hasHydrated, setHasHydrated] = useState(false);
  const [session, setSession] = useState<ReturnType<typeof readLeaguesAuthSession>>(null);

  useEffect(() => {
    const syncSession = () => {
      setSession(readLeaguesAuthSession());
      setHasHydrated(true);
    };

    syncSession();
    window.addEventListener(LEAGUES_SESSION_UPDATED_EVENT, syncSession);
    window.addEventListener("storage", syncSession);

    return () => {
      window.removeEventListener(LEAGUES_SESSION_UPDATED_EVENT, syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  if (!hasHydrated) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#faf8f4] text-slate-500">
        Loading leagues...
      </div>
    );
  }

  const isAdmin = session?.mode === "admin";

  if (isAdmin) {
    return <AdminLeaguesView />;
  }

  return <ParticipantLeaguesView enrolledCourses={session?.user.enrolledCourses ?? []} />;
}

'use client'

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/leagues/components/ui/dialog";
import { Input } from "@/app/leagues/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/leagues/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/leagues/components/ui/table";
import type { RosterMember } from "@/lib/features/leagues/types";
import {
  addRosterPlayer,
  getRosterCandidatesForLeague,
  getRosterForLeague,
  getRosterFeatureData,
  removeRosterPlayer,
} from "@/lib/features/roster/api";
import { PROFILE_ROUTES } from "@/lib/features/profile/constants";
import type { FindPlayerCandidate } from "@/lib/features/roster/types";

function statusBadgeClassName(status: string) {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-700 hover:bg-green-100";
    case "bench":
      return "bg-amber-100 text-amber-700 hover:bg-amber-100";
    default:
      return "bg-slate-100 text-slate-700 hover:bg-slate-100";
  }
}

function gradeBadgeClassName(status: string) {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700 hover:bg-green-100";
    case "pending":
      return "bg-amber-100 text-amber-700 hover:bg-amber-100";
    case "rejected":
      return "bg-red-100 text-red-700 hover:bg-red-100";
    default:
      return "bg-slate-100 text-slate-700 hover:bg-slate-100";
  }
}

type RosterTabProps = {
  leagueId: string;
};

export function RosterTab({ leagueId }: RosterTabProps) {
  const rosterFeatureData = useMemo(() => getRosterFeatureData(), []);
  const [roster, setRoster] = useState<RosterMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("worth-high");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [findPlayerSearch, setFindPlayerSearch] = useState("");
  const [majorFilter, setMajorFilter] = useState("all");
  const [selectedRosterMember, setSelectedRosterMember] = useState<RosterMember | null>(null);
  const [availableCandidates, setAvailableCandidates] = useState<FindPlayerCandidate[]>([]);
  const [isMutating, setIsMutating] = useState(false);

  const loadRoster = async () => {
    const [rosterItems, candidates] = await Promise.all([
      getRosterForLeague(leagueId),
      getRosterCandidatesForLeague(leagueId),
    ]);

    setRoster(rosterItems);
    setAvailableCandidates(candidates);
    setError(null);
  };

  useEffect(() => {
    let cancelled = false;

    void Promise.all([
      getRosterForLeague(leagueId),
      getRosterCandidatesForLeague(leagueId),
    ])
      .then(([items, candidates]) => {
        if (cancelled) return;
        setRoster(items);
        setAvailableCandidates(candidates);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load team roster");
        setRoster([]);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [leagueId]);

  const filteredCandidates = useMemo(() => {
    const query = findPlayerSearch.trim().toLowerCase();
    return availableCandidates.filter((candidate) => {
      const matchesSearch =
        !query ||
        candidate.name.toLowerCase().includes(query) ||
        candidate.major.toLowerCase().includes(query);
      const matchesMajor =
        majorFilter === "all" || candidate.major.toLowerCase() === majorFilter;
      const alreadyOnRoster = roster.some((member) => member.userId === candidate.id);
      return matchesSearch && matchesMajor && !alreadyOnRoster;
    });
  }, [availableCandidates, findPlayerSearch, majorFilter, roster]);

  const filteredRoster = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const nextRoster = roster.filter((player) => {
      const matchesSearch =
        !query ||
        player.user.displayName.toLowerCase().includes(query) ||
        player.user.email.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || player.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    return [...nextRoster].sort((left, right) => {
      switch (sortBy) {
        case "worth-low":
          return left.worth - right.worth;
        case "points-high":
          return right.points - left.points;
        case "points-low":
          return left.points - right.points;
        default:
          return right.worth - left.worth;
      }
    });
  }, [roster, searchQuery, statusFilter, sortBy]);

  const budgetRemaining = rosterFeatureData.team.budget - rosterFeatureData.team.budgetUsed;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-6">
        <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
          <CardHeader className="border-b border-slate-200/80 px-6 py-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">
                  Team Roster
                </CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Track your current roster, remove players, and add new candidates.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search roster..."
                    className="h-11 rounded-[16px] border-[#ddd5c6] bg-white pl-9 text-sm shadow-none"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-11 w-[150px] rounded-[16px] border-[#ddd5c6] bg-white text-sm shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="bench">Bench</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-11 w-[150px] rounded-[16px] border-[#ddd5c6] bg-white text-sm shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="worth-high">Worth High-Low</SelectItem>
                    <SelectItem value="worth-low">Worth Low-High</SelectItem>
                    <SelectItem value="points-high">Points High-Low</SelectItem>
                    <SelectItem value="points-low">Points Low-High</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  className="h-11 rounded-[16px] bg-[#458bd1] px-5 text-sm font-medium text-white hover:bg-[#3b7fbe]"
                  onClick={() => setShowAddDialog(true)}
                >
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Player
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {isLoading ? (
              <div className="px-6 py-10 text-sm text-slate-500">Loading roster...</div>
            ) : error ? (
              <div className="px-6 py-10 text-sm text-rose-600">{error}</div>
            ) : filteredRoster.length === 0 ? (
              <div className="px-6 py-10 text-sm text-slate-500">
                No roster entries match the current search or filters.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Player</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Course Load</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Worth</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Points</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Grade Status</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Last Update</TableHead>
                    <TableHead className="pr-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoster.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell className="px-6">
                        <div>
                          <Link
                            href={`${PROFILE_ROUTES.detail(player.userId)}?leagueId=${leagueId}`}
                            className="font-medium text-slate-900 transition-colors hover:text-sky-600"
                          >
                            {player.user.displayName}
                          </Link>
                          <p className="text-sm text-slate-500">{player.user.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusBadgeClassName(player.status)}>{player.status}</Badge>
                      </TableCell>
                      <TableCell>{player.courseLoad}</TableCell>
                      <TableCell>${player.worth}</TableCell>
                      <TableCell>{player.points}</TableCell>
                      <TableCell>
                        <Badge className={gradeBadgeClassName(player.gradeStatus)}>{player.gradeStatus}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-500">{player.lastUpdate}</TableCell>
                      <TableCell className="pr-6">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-rose-500 hover:bg-rose-50 hover:text-rose-600"
                          onClick={() => {
                            setSelectedRosterMember(player);
                            setShowRemoveDialog(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
          <CardHeader className="border-b border-slate-200/80 px-6 py-5">
            <CardTitle className="text-[1.1rem] tracking-[-0.03em] text-slate-900">
              Team Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-6 py-6 text-sm text-slate-700">
            <p><span className="font-medium text-slate-900">Roster Size:</span> {roster.length}</p>
            <p><span className="font-medium text-slate-900">Budget Remaining:</span> ${budgetRemaining}</p>
            <p><span className="font-medium text-slate-900">Best Performer:</span> {rosterFeatureData.teamPerformance.bestPerformer}</p>
            <p><span className="font-medium text-slate-900">Points This Week:</span> {rosterFeatureData.teamPerformance.pointsThisWeek}</p>
          </CardContent>
        </Card>

        <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
          <CardHeader className="border-b border-slate-200/80 px-6 py-5">
            <CardTitle className="text-[1.1rem] tracking-[-0.03em] text-slate-900">
              Top Teams
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-6 py-6">
            {rosterFeatureData.topTeams.slice(0, 5).map((team) => (
              <div key={team.rank} className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-900">#{team.rank} {team.name}</span>
                <span className="text-slate-500">{team.points} pts</span>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl rounded-[28px] border-[#ddd5c6] bg-white p-0 shadow-[0_32px_90px_-42px_rgba(15,23,42,0.35)]">
          <DialogHeader className="border-b border-[#efe8db] px-6 py-5">
            <DialogTitle>Add player</DialogTitle>
            <DialogDescription>
              Find candidates and add them to your team workspace.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-6 py-5">
            <div className="grid gap-3 md:grid-cols-[1fr_180px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={findPlayerSearch}
                  onChange={(event) => setFindPlayerSearch(event.target.value)}
                  placeholder="Search players by name or major..."
                  className="h-11 rounded-[14px] border-[#ddd5c6] bg-white pl-9 text-sm shadow-none"
                />
              </div>
              <Select value={majorFilter} onValueChange={setMajorFilter}>
                <SelectTrigger className="h-11 rounded-[14px] border-[#ddd5c6] bg-white text-sm shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Majors</SelectItem>
                  {Array.from(new Set(availableCandidates.map((player) => player.major))).map((major) => (
                    <SelectItem key={major} value={major.toLowerCase()}>
                      {major}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
              {filteredCandidates.map((candidate) => (
                <div
                  key={candidate.id}
                  className="flex items-center justify-between rounded-[18px] border border-slate-200 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">{candidate.name}</p>
                    <p className="text-sm text-slate-500">{candidate.major}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right text-sm text-slate-500">
                      <p>GPA {candidate.gpa.toFixed(2)}</p>
                      <p>${candidate.worth}</p>
                    </div>
                    <Button
                      className="rounded-[14px] bg-[#458bd1] text-white hover:bg-[#3b7fbe]"
                      disabled={isMutating}
                      onClick={() => {
                        setIsMutating(true)
                        void addRosterPlayer(leagueId, candidate.id)
                          .then(loadRoster)
                          .then(() => {
                            toast.success(`${candidate.name} added to team`)
                            setShowAddDialog(false)
                          })
                          .catch((err: unknown) => {
                            toast.error(err instanceof Error ? err.message : "Could not add player")
                          })
                          .finally(() => {
                            setIsMutating(false)
                          })
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </div>
              ))}
              {filteredCandidates.length === 0 ? (
                <div className="rounded-[18px] border border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
                  No available players match the current search.
                </div>
              ) : null}
            </div>
          </div>
          <DialogFooter className="border-t border-[#efe8db] px-6 py-4">
            <Button variant="outline" className="h-11 rounded-[16px] px-5" onClick={() => setShowAddDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <DialogContent className="max-w-md rounded-[28px] border-[#ddd5c6] bg-white p-0 shadow-[0_32px_90px_-42px_rgba(15,23,42,0.35)]">
          <DialogHeader className="border-b border-[#efe8db] px-6 py-5">
            <DialogTitle>Remove player</DialogTitle>
            <DialogDescription>
              {selectedRosterMember?.user.displayName ?? "This player"} will be removed from your current roster view.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-t border-[#efe8db] px-6 py-4">
            <Button variant="outline" className="h-11 rounded-[16px] px-5" onClick={() => setShowRemoveDialog(false)}>
              Cancel
            </Button>
            <Button
              className="h-11 rounded-[16px] bg-rose-600 px-5 text-white hover:bg-rose-700"
              disabled={isMutating}
              onClick={() => {
                if (!selectedRosterMember) return;
                setIsMutating(true)
                void removeRosterPlayer(leagueId, selectedRosterMember.id)
                  .then(loadRoster)
                  .then(() => {
                    toast.success(`${selectedRosterMember.user.displayName} removed from team`)
                    setShowRemoveDialog(false)
                    setSelectedRosterMember(null)
                  })
                  .catch((err: unknown) => {
                    toast.error(err instanceof Error ? err.message : "Could not remove player")
                  })
                  .finally(() => {
                    setIsMutating(false)
                  })
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

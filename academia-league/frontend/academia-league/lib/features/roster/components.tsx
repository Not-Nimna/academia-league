"use client";

import Link from "next/link";
import {
  Bell,
  ExternalLink,
  Eye,
  Search,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserMinus,
  UserPlus,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/lib/features/leagues/components/alert-dialog";
import {
  Avatar,
  AvatarFallback,
} from "@/lib/features/leagues/components/avatar";
import { Badge } from "@/lib/features/leagues/components/badge";
import { Button } from "@/lib/features/leagues/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/lib/features/leagues/components/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/lib/features/leagues/components/dialog";
import { Input } from "@/lib/features/leagues/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/features/leagues/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/lib/features/leagues/components/table";
import { getPlayerInitials } from "@/lib/features/roster/api";
import {
  FIND_PLAYER_MAJOR_OPTIONS,
  ROSTER_SORT_OPTIONS,
  ROSTER_STATUS_OPTIONS,
} from "@/lib/features/roster/constants";
import { useRosterTabState } from "@/lib/features/roster/hooks";
import type {
  FindPlayerCandidate,
  RosterStatusFilter,
} from "@/lib/features/roster/types";

function getStatusBadge(status: RosterStatusFilter | "injured") {
  switch (status) {
    case "active":
      return (
        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
          Active
        </Badge>
      );
    case "bench":
      return (
        <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
          Under Review
        </Badge>
      );
    case "inactive":
      return <Badge variant="secondary">Inactive</Badge>;
    case "injured":
      return <Badge variant="outline">Injured</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getGradeStatusBadge(status: "approved" | "pending" | "rejected") {
  switch (status) {
    case "approved":
      return (
        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
          Approved
        </Badge>
      );
    case "pending":
      return (
        <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
          Pending
        </Badge>
      );
    case "rejected":
      return (
        <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100">
          Rejected
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function RemovePlayerDialog({
  open,
  onConfirm,
  onOpenChange,
  playerName,
}: Readonly<{
  open: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  playerName?: string;
}>) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove player from team?</AlertDialogTitle>
          <AlertDialogDescription>
            {playerName
              ? `This will remove ${playerName} from your current roster.`
              : "This will remove the selected player from your current roster."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={onConfirm}
          >
            Remove player
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function PlayerProfileDialog({
  email,
  name,
  onOpenChange,
  open,
}: Readonly<{
  email?: string;
  name?: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Player Profile</DialogTitle>
          <DialogDescription>
            Quick view of the selected roster member.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-xl border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10 text-primary">
                {name ? getPlayerInitials(name) : "P"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{name ?? "Unknown player"}</p>
              <p className="text-sm text-muted-foreground">
                {email ?? "No email available"}
              </p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} variant="outline">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddPlayerDialog({
  onConfirm,
  onOpenChange,
  open,
  player,
}: Readonly<{
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  player: FindPlayerCandidate | null;
}>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add player to roster</DialogTitle>
          <DialogDescription>
            Review the candidate before adding them to your team.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 rounded-xl border p-4">
          <p className="font-semibold">{player?.name ?? "No player selected"}</p>
          <p className="text-sm text-muted-foreground">
            Major: {player?.major ?? "Unknown"}
          </p>
          <p className="text-sm text-muted-foreground">
            GPA: {player?.gpa?.toFixed(1) ?? "N/A"}
          </p>
          <p className="text-sm text-muted-foreground">
            Worth: ${player?.worth?.toLocaleString() ?? "0"}
          </p>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} variant="outline">
            Cancel
          </Button>
          <Button onClick={onConfirm}>Add player</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RosterTab() {
  const {
    budgetRemaining,
    filteredFindPlayers,
    filteredRoster,
    findPlayerSearch,
    majorFilter,
    searchQuery,
    selectedAddPlayer,
    selectedRosterPlayer,
    showAddDialog,
    showProfileDialog,
    showRemoveDialog,
    sortBy,
    statusFilter,
    team,
    teamPerformance,
    topTeams,
    upcomingDeadlines,
    setFindPlayerSearch,
    setMajorFilter,
    setSearchQuery,
    setShowAddDialog,
    setShowProfileDialog,
    setShowRemoveDialog,
    setSortBy,
    setStatusFilter,
    handleAddPlayer,
    handleNudge,
    handleRemovePlayer,
    handleViewCandidate,
    handleWatchlist,
    openAddPlayer,
    openPlayerProfile,
    openRemovePlayer,
  } = useRosterTabState();

  return (
    <>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="p-4">
                <div className="mb-1 flex items-center gap-2 text-muted-foreground">
                  <Trophy className="h-4 w-4" />
                  <span className="text-sm">TEAM NAME</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold">{team.name}</span>
                  <Button className="h-6 w-6" size="icon" variant="ghost">
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="mb-1 flex items-center gap-2 text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">BUDGET</span>
                </div>
                <p className="text-xl font-bold">
                  ${budgetRemaining.toLocaleString()}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    / ${team.budget.toLocaleString()}
                  </span>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="mb-1 flex items-center gap-2 text-muted-foreground">
                  <Trophy className="h-4 w-4" />
                  <span className="text-sm">TEAM RANK</span>
                </div>
                <p className="text-xl font-bold">Rank #{team.rank} of 24</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-4">
              <span className="text-sm text-muted-foreground">TOTAL POINTS</span>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">
                  {team.totalPoints.toLocaleString()}
                </span>
                <span className="text-sm text-emerald-600">
                  +{teamPerformance.pointsThisWeek} this week
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Roster</CardTitle>
                <span className="text-sm text-muted-foreground">
                  {filteredRoster.length} players
                </span>
              </div>
              <div className="mt-4 flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search your roster..."
                    value={searchQuery}
                  />
                </div>
                <Select
                  onValueChange={(value) =>
                    setStatusFilter(value as typeof statusFilter)
                  }
                  value={statusFilter}
                >
                  <SelectTrigger className="w-full bg-card lg:w-40">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROSTER_STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  onValueChange={(value) => setSortBy(value as typeof sortBy)}
                  value={sortBy}
                >
                  <SelectTrigger className="w-full bg-card lg:w-52">
                    <SelectValue placeholder="Sort roster" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROSTER_SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PLAYER</TableHead>
                    <TableHead>STATUS</TableHead>
                    <TableHead>COURSE LOAD</TableHead>
                    <TableHead>WORTH</TableHead>
                    <TableHead>POINTS</TableHead>
                    <TableHead>LAST UPDATE</TableHead>
                    <TableHead>GRADE STATUS</TableHead>
                    <TableHead>ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoster.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-xs text-primary">
                              {getPlayerInitials(player.user.displayName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">
                              {player.user.displayName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {player.user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(player.status)}</TableCell>
                      <TableCell>{player.courseLoad} courses</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          ${player.worth}
                          {player.worth > 550 ? (
                            <TrendingUp className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <TrendingDown className="h-3 w-3 text-rose-600" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{player.points}</TableCell>
                      <TableCell>{player.lastUpdate}</TableCell>
                      <TableCell>
                        {getGradeStatusBadge(player.gradeStatus)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            onClick={() => openPlayerProfile(player.id)}
                            size="sm"
                            variant="outline"
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </Button>
                          <Button
                            onClick={() =>
                              handleWatchlist(player.user.displayName)
                            }
                            size="sm"
                            variant="outline"
                          >
                            <UserPlus className="h-3 w-3" />
                            Watch
                          </Button>
                          <Button
                            onClick={() => handleNudge(player.user.displayName)}
                            size="sm"
                            variant="outline"
                          >
                            <Bell className="h-3 w-3" />
                            Nudge
                          </Button>
                          <Button
                            className="text-destructive"
                            onClick={() => openRemovePlayer(player.id)}
                            size="sm"
                            variant="ghost"
                          >
                            <UserMinus className="h-3 w-3" />
                            Remove
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Team Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Points this week
                </span>
                <span className="font-semibold text-emerald-600">
                  +{teamPerformance.pointsThisWeek}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Points this month
                </span>
                <span className="font-semibold text-emerald-600">
                  +{teamPerformance.pointsThisMonth}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Best performer
                </span>
                <span className="font-semibold">
                  {teamPerformance.bestPerformer}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">TOP 5 TEAMS</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {topTeams.map((topTeam) => (
                <div
                  key={topTeam.rank}
                  className={`flex items-center justify-between rounded p-2 ${
                    topTeam.name === team.name ? "bg-primary/10" : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-5 text-sm ${
                        topTeam.rank <= 3
                          ? "font-semibold text-amber-600"
                          : "text-muted-foreground"
                      }`}
                    >
                      {topTeam.rank}.
                    </span>
                    <span className="text-sm">{topTeam.name}</span>
                  </div>
                  <span className="text-sm font-medium">
                    {topTeam.points.toLocaleString()} pts
                  </span>
                </div>
              ))}
              <Button asChild className="w-full" variant="link">
                <Link href="/dashboard">Open Full Leaderboard</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingDeadlines.map((deadline) => (
                <div
                  key={deadline.id}
                  className="flex items-start justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{deadline.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {deadline.code}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{deadline.date}</p>
                    <Badge
                      className="border-amber-200 text-xs text-amber-600"
                      variant="outline"
                    >
                      {deadline.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Find Players</CardTitle>
              <p className="text-xs text-muted-foreground">
                Search players in your league to add to your roster.
              </p>
            </CardHeader>
            <CardContent>
              <div className="relative mb-3">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-9"
                  onChange={(event) => setFindPlayerSearch(event.target.value)}
                  placeholder="Search by name or major..."
                  value={findPlayerSearch}
                />
              </div>
              <div className="mb-4">
                <Select onValueChange={setMajorFilter} value={majorFilter}>
                  <SelectTrigger className="w-full bg-card">
                    <SelectValue placeholder="All Majors" />
                  </SelectTrigger>
                  <SelectContent>
                    {FIND_PLAYER_MAJOR_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto">
                {filteredFindPlayers.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-xs text-primary">
                          {getPlayerInitials(player.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{player.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {player.major} · GPA {player.gpa.toFixed(1)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Worth ${player.worth}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => openAddPlayer(player.id)} size="sm">
                        <UserPlus className="h-3 w-3" />
                        Add
                      </Button>
                      <Button
                        onClick={() => handleViewCandidate(player)}
                        size="sm"
                        variant="outline"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredFindPlayers.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No players found matching your criteria.
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <RemovePlayerDialog
        onConfirm={handleRemovePlayer}
        onOpenChange={setShowRemoveDialog}
        open={showRemoveDialog}
        playerName={selectedRosterPlayer?.user.displayName}
      />

      <PlayerProfileDialog
        email={selectedRosterPlayer?.user.email}
        name={selectedRosterPlayer?.user.displayName}
        onOpenChange={setShowProfileDialog}
        open={showProfileDialog}
      />

      <AddPlayerDialog
        onConfirm={handleAddPlayer}
        onOpenChange={setShowAddDialog}
        open={showAddDialog}
        player={selectedAddPlayer}
      />
    </>
  );
}

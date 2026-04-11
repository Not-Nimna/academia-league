import {
  mockFindPlayers,
  mockGradeSubmissions,
  mockRoster,
  mockTeamPerformance,
  mockTeams,
  mockTop5Teams,
  mockUpcomingDeadlines,
} from "@/lib/features/leagues/data/mock/teams";
import { mockUsers } from "@/lib/features/leagues/data/mock/users";
import { authenticatedJsonFetch } from "@/lib/api/authenticated-fetch";
import type { RosterMember } from "@/lib/features/leagues/types";
import { getCurrentUserTeamForLeague, getTeamLeagues } from "@/lib/features/teams/api";
import type {
  FindPlayerCandidate,
  PlayerAssessment,
  PlayerDetailSnapshot,
  PlayerRecentChange,
  RosterFeatureData,
  RosterSortOption,
  RosterStatusFilter,
  TeamRosterDashboard,
} from "@/lib/features/roster/types";

type BackendRosterUser = {
  id?: string | number;
  username?: string;
  email?: string;
  displayName?: string;
  display_name?: string;
  major?: string;
  university?: string;
  year?: string;
  role?: string;
};

type BackendRosterMember = {
  id: string | number;
  userId?: string | number;
  user_id?: string | number;
  teamId?: string | number;
  team_id?: string | number;
  leagueId?: string | number;
  league_id?: string | number;
  status?: string;
  courseLoad?: number;
  course_load?: number;
  worth?: number;
  points?: number;
  lastUpdate?: string | null;
  last_update?: string | null;
  gradeStatus?: string;
  grade_status?: string;
  user?: BackendRosterUser;
};

type BackendTeamDashboardPayload = {
  team?: {
    roster_count?: number;
    max_roster_size?: number;
    budget_remaining?: number;
  };
  team_performance?: {
    best_performer?: string | null;
    points_this_week?: number;
  };
  top_teams?: Array<{
    rank?: number;
    name?: string;
    points?: number;
  }>;
};

function normalizeRosterStatus(
  status: unknown,
): RosterMember["status"] {
  if (
    status === "active" ||
    status === "bench" ||
    status === "injured" ||
    status === "inactive"
  ) {
    return status;
  }

  return "inactive";
}

function normalizeGradeStatus(
  status: unknown,
): RosterMember["gradeStatus"] {
  if (status === "approved" || status === "pending" || status === "rejected") {
    return status;
  }

  return "pending";
}

function mapBackendRosterMember(member: BackendRosterMember): RosterMember {
  const user = member.user ?? {};
  const username = String(user.username ?? "");
  const email = String(user.email ?? "");
  const displayName = String(
    user.displayName ??
      user.display_name ??
      user.username ??
      user.email ??
      "",
  );

  return {
    id: String(member.id),
    userId: String(member.userId ?? member.user_id ?? user.id ?? ""),
    teamId: String(member.teamId ?? member.team_id ?? ""),
    leagueId: String(member.leagueId ?? member.league_id ?? ""),
    status: normalizeRosterStatus(member.status),
    courseLoad: Number(member.courseLoad ?? member.course_load ?? 0),
    worth: Number(member.worth ?? 0),
    points: Number(member.points ?? 0),
    lastUpdate: String(member.lastUpdate ?? member.last_update ?? ""),
    gradeStatus: normalizeGradeStatus(member.gradeStatus ?? member.grade_status),
    user: {
      id: String(user.id ?? member.userId ?? member.user_id ?? ""),
      username,
      email,
      displayName,
      major: String(user.major ?? ""),
      university: String(user.university ?? ""),
      year: String(user.year ?? ""),
      role: user.role === "admin" || user.role === "league_admin" ? "admin" : "participant",
      avatarUrl: undefined,
      bio: "",
      enrolledCourses: [],
      selectedMode: "participant",
      settings: {
        showProfilePublicly: true,
        showGpaOnProfile: true,
        allowLeagueInvitations: true,
        notifications: {
          scoreUpdates: true,
          leaderboardChanges: true,
          draftReminders: true,
          leagueInvitations: true,
          weeklySummary: true,
          tradeAlerts: true,
          gradeStatusUpdates: true,
        },
      },
      createdAt: "",
      gpa: undefined,
    },
  };
}

async function resolveCurrentTeamId(leagueId: string): Promise<string | null> {
  const currentTeam = await getCurrentUserTeamForLeague(leagueId);

  if (!currentTeam) {
    return null;
  }

  return String(currentTeam.id);
}

function requireTeamId(teamId: string): string {
  const normalizedTeamId = String(teamId ?? "").trim();

  if (!normalizedTeamId) {
    throw new Error("teamId is required");
  }

  return normalizedTeamId;
}

export async function getRosterForTeam(teamId: string): Promise<RosterMember[]> {
  const normalizedTeamId = requireTeamId(teamId);
  const rosterPayload = await authenticatedJsonFetch<{ roster: BackendRosterMember[] }>(
    `/api/v1/teams/${normalizedTeamId}/roster`,
  );

  return rosterPayload.roster.map(mapBackendRosterMember);
}

export async function getRosterForLeague(leagueId: string): Promise<RosterMember[]> {
  const teamId = await resolveCurrentTeamId(leagueId);

  if (!teamId) {
    return [];
  }

  return getRosterForTeam(teamId);
}

export async function getRosterCandidatesForTeam(teamId: string): Promise<FindPlayerCandidate[]> {
  const normalizedTeamId = requireTeamId(teamId);
  const payload = await authenticatedJsonFetch<{
    candidates: Array<{
      id: string | number;
      name: string;
      major?: string;
      gpa?: number | null;
      worth?: number;
    }>;
  }>(`/api/v1/teams/${normalizedTeamId}/roster/search`);

  return (payload.candidates ?? []).map((candidate) => ({
    id: String(candidate.id),
    name: String(candidate.name),
    major: String(candidate.major ?? ""),
    gpa: typeof candidate.gpa === "number" ? candidate.gpa : null,
    worth: Number(candidate.worth ?? 0),
  }));
}

export async function getRosterCandidatesForLeague(
  leagueId: string,
): Promise<FindPlayerCandidate[]> {
  const teamId = await resolveCurrentTeamId(leagueId);

  if (!teamId) {
    return [];
  }

  return getRosterCandidatesForTeam(teamId);
}

export async function getRosterDashboardForTeam(
  teamId: string,
): Promise<TeamRosterDashboard> {
  const normalizedTeamId = requireTeamId(teamId);
  const payload = await authenticatedJsonFetch<BackendTeamDashboardPayload>(
    `/api/v1/teams/${normalizedTeamId}/dashboard`,
  );

  return {
    rosterSize: Number(payload.team?.roster_count ?? 0),
    rosterLimit: Number(payload.team?.max_roster_size ?? 5),
    budgetRemaining: Number(payload.team?.budget_remaining ?? 0),
    bestPerformer: payload.team_performance?.best_performer
      ? String(payload.team_performance.best_performer)
      : null,
    pointsThisWeek: Number(payload.team_performance?.points_this_week ?? 0),
    topTeams: (payload.top_teams ?? []).map((team, index) => ({
      rank: Number(team.rank ?? index + 1),
      name: String(team.name ?? ""),
      points: Number(team.points ?? 0),
    })),
  };
}

export async function addRosterPlayer(teamId: string, userId: string): Promise<void> {
  const normalizedTeamId = requireTeamId(teamId);
  await authenticatedJsonFetch<{ message: string }>(
    `/api/v1/teams/${normalizedTeamId}/roster/add-player`,
    {
      method: "POST",
      body: JSON.stringify({ userId }),
    },
  );
}

export async function removeRosterPlayer(teamId: string, rosterEntryId: string): Promise<void> {
  const normalizedTeamId = requireTeamId(teamId);
  await authenticatedJsonFetch<{ message: string }>(
    `/api/v1/teams/${normalizedTeamId}/roster/${rosterEntryId}/remove`,
    {
      method: "DELETE",
    },
  );
}

export function getRosterFeatureData(): RosterFeatureData {
  return {
    team: mockTeams[0],
    roster: mockRoster,
    teamPerformance: mockTeamPerformance,
    topTeams: mockTop5Teams,
    upcomingDeadlines: mockUpcomingDeadlines,
    availablePlayers: mockFindPlayers,
  };
}

export function filterRoster(
  roster: RosterMember[],
  searchQuery: string,
  statusFilter: RosterStatusFilter,
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return roster.filter((player) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      player.user.displayName.toLowerCase().includes(normalizedQuery) ||
      player.user.email.toLowerCase().includes(normalizedQuery);
    const matchesStatus =
      statusFilter === "all" || player.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
}

export function sortRoster(
  roster: RosterMember[],
  sortBy: RosterSortOption,
) {
  const sortedRoster = [...roster];

  sortedRoster.sort((left, right) => {
    switch (sortBy) {
      case "worth-high":
        return right.worth - left.worth;
      case "worth-low":
        return left.worth - right.worth;
      case "points-high":
        return right.points - left.points;
      case "points-low":
        return left.points - right.points;
      default:
        return 0;
    }
  });

  return sortedRoster;
}

export function filterFindPlayers(
  players: FindPlayerCandidate[],
  searchQuery: string,
  majorFilter: string,
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return players.filter((player) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      player.name.toLowerCase().includes(normalizedQuery) ||
      player.major.toLowerCase().includes(normalizedQuery);
    const matchesMajor =
      majorFilter === "all" || player.major.toLowerCase() === majorFilter;

    return matchesSearch && matchesMajor;
  });
}

export function getPlayerInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function createSyntheticRosterMember(userId: string): RosterMember | null {
  const user = mockUsers.find((candidate) => candidate.id === userId);

  if (!user) {
    return null;
  }

  const rosterIndex = mockUsers.findIndex((candidate) => candidate.id === userId);

  return {
    id: `synthetic-${user.id}`,
    userId: user.id,
    teamId: mockTeams[0].id,
    leagueId: mockTeams[0].leagueId,
    status: "active",
    courseLoad: 3 + (rosterIndex % 2),
    worth: 460 + rosterIndex * 18,
    points: 210 + rosterIndex * 16,
    lastUpdate: "2024-02-28",
    gradeStatus: rosterIndex % 3 === 0 ? "pending" : "approved",
    user,
  };
}

function getRosterMemberByUserId(userId: string): RosterMember | null {
  return (
    mockRoster.find((player) => player.userId === userId) ??
    createSyntheticRosterMember(userId)
  );
}

function buildRecentChanges(player: RosterMember): PlayerRecentChange[] {
  return [
    {
      id: `${player.id}-change-1`,
      title: `${player.user.major === "Mathematics" ? "STAT200" : "CS301"} Midterm`,
      dateLabel: "Feb 25",
      worthImpact: 30,
    },
    {
      id: `${player.id}-change-2`,
      title: "STAT200 Quiz 3",
      dateLabel: "Feb 20",
      worthImpact: 10,
    },
    {
      id: `${player.id}-change-3`,
      title: "CS301 Quiz 2",
      dateLabel: "Feb 15",
      worthImpact: 8,
    },
    {
      id: `${player.id}-change-4`,
      title: "MATH250 PS4",
      dateLabel: "Feb 10",
      worthImpact: -5,
    },
    {
      id: `${player.id}-change-5`,
      title: "CS301 Quiz 1",
      dateLabel: "Feb 5",
      worthImpact: 12,
    },
  ];
}

function buildAssessments(player: RosterMember): PlayerAssessment[] {
  const baseAssessments = mockGradeSubmissions
    .filter((submission) => submission.playerId === player.id)
    .map<PlayerAssessment>((submission, index) => ({
      id: submission.id,
      course: submission.courseCode,
      type:
        submission.courseName.toLowerCase().includes("midterm") ? "Midterm" :
        submission.courseName.toLowerCase().includes("quiz") ? "Quiz" :
        "Assignment",
      assessment: submission.courseName,
      grade: submission.grade,
      points: Math.max(25, submission.score),
      worthImpact: index === 0 ? 30 : index === 1 ? 10 : -6,
      evidence: submission.evidenceUrl.endsWith(".pdf") ? "PDF" : submission.evidenceUrl,
      status: submission.status,
      tab:
        submission.status === "pending" ? "submitted" :
        submission.status === "approved" ? "overview" :
        "history",
    }));

  if (baseAssessments.length > 0) {
    return baseAssessments;
  }

  return [
    {
      id: `${player.id}-assessment-1`,
      course: "CS301",
      type: "Midterm",
      assessment: "Midterm Exam",
      grade: "A",
      points: 95,
      worthImpact: 30,
      evidence: "-",
      status: "approved",
      tab: "overview",
    },
    {
      id: `${player.id}-assessment-2`,
      course: "STAT200",
      type: "Quiz",
      assessment: "Quiz 3",
      grade: "88%",
      points: 40,
      worthImpact: 10,
      evidence: "-",
      status: "approved",
      tab: "overview",
    },
    {
      id: `${player.id}-assessment-3`,
      course: "MATH250",
      type: "Problem Set",
      assessment: "Problem Set 4",
      grade: "Pending",
      points: 18,
      worthImpact: 0,
      evidence: "Screenshot",
      status: "pending",
      tab: "submitted",
    },
    {
      id: `${player.id}-assessment-4`,
      course: "ENG101",
      type: "Essay",
      assessment: "Research Essay #2",
      grade: "B+",
      points: 24,
      worthImpact: -5,
      evidence: "PDF",
      status: "rejected",
      tab: "history",
    },
  ];
}

export function getRosterPlayerDetail(userId: string): PlayerDetailSnapshot | null {
  const player = getRosterMemberByUserId(userId);

  if (!player) {
    return null;
  }

  const team = mockTeams.find((entry) => entry.id === player.teamId) ?? mockTeams[0];
  const recentChanges = buildRecentChanges(player);
  const assessments = buildAssessments(player);
  const pendingItems = assessments.filter((assessment) => assessment.status === "pending").length;
  const totalRecentWorthImpact = recentChanges.reduce((sum, change) => sum + change.worthImpact, 0);

  return {
    player,
    team,
    isOnRoster: mockRoster.some((entry) => entry.userId === userId),
    stats: {
      currentWorth: player.worth,
      seasonPoints: player.points,
      recentChangePercent: Number(((totalRecentWorthImpact / Math.max(player.worth - totalRecentWorthImpact, 1)) * 100).toFixed(1)),
      pendingItems,
    },
    recentChanges,
    assessments,
  };
}

type BackendPlayerDetail = {
  player: BackendRosterMember;
};

type BackendRecentChanges = {
  changes: Array<{
    id: string | number;
    title: string;
    dateLabel?: string;
    date_label?: string;
    worthImpact?: number;
    worth_impact?: number;
  }>;
};

type BackendAssessments = {
  assessments: Array<{
    id: string | number;
    course?: string;
    type?: string;
    assessment?: string;
    grade?: string;
    points?: number;
    worthImpact?: number;
    worth_impact?: number;
    evidence?: string;
    status?: "approved" | "pending" | "rejected";
  }>;
};

function mapBackendRecentChanges(payload: BackendRecentChanges): PlayerRecentChange[] {
  return (payload.changes ?? []).map((change, index) => ({
    id: String(change.id ?? `change-${index}`),
    title: String(change.title ?? "Worth update"),
    dateLabel: String(change.dateLabel ?? change.date_label ?? ""),
    worthImpact: Number(change.worthImpact ?? change.worth_impact ?? 0),
  }));
}

function mapBackendAssessments(payload: BackendAssessments): PlayerAssessment[] {
  return (payload.assessments ?? []).map((assessment, index) => ({
    id: String(assessment.id ?? `assessment-${index}`),
    course: String(assessment.course ?? "Course"),
    type: String(assessment.type ?? "Assessment"),
    assessment: String(assessment.assessment ?? "Assessment"),
    grade: String(assessment.grade ?? "Pending"),
    points: Number(assessment.points ?? 0),
    worthImpact: Number(assessment.worthImpact ?? assessment.worth_impact ?? 0),
    evidence: String(assessment.evidence ?? "-"),
    status: assessment.status ?? "pending",
    tab:
      assessment.status === "pending"
        ? "submitted"
        : assessment.status === "rejected"
          ? "history"
          : "overview",
  }));
}

function toTeamShape(teamId: string, leagueId: string, name?: string) {
  return {
    id: teamId,
    name: name || "Team",
    leagueId,
    captainId: "",
    budget: 1000,
    budgetUsed: 0,
    rank: 1,
    totalPoints: 0,
    status: "active" as const,
    createdAt: "",
  };
}

export async function getRosterPlayerDetailForLeague(
  userId: string,
  leagueId?: string | null,
): Promise<PlayerDetailSnapshot | null> {
  const resolvedLeagueId =
    leagueId ||
    (await getTeamLeagues()).find((league) => league.myRole === "member")?.id ||
    null;

  if (!resolvedLeagueId) {
    return getRosterPlayerDetail(userId);
  }

  const currentTeam = await getCurrentUserTeamForLeague(resolvedLeagueId);
  if (!currentTeam) {
    return getRosterPlayerDetail(userId);
  }

  try {
    const [playerPayload, recentChangesPayload, assessmentsPayload] = await Promise.all([
      authenticatedJsonFetch<BackendPlayerDetail>(
        `/api/v1/teams/${currentTeam.id}/players/${userId}`,
      ),
      authenticatedJsonFetch<BackendRecentChanges>(
        `/api/v1/teams/${currentTeam.id}/players/${userId}/recent-changes`,
      ),
      authenticatedJsonFetch<BackendAssessments>(
        `/api/v1/teams/${currentTeam.id}/players/${userId}/assessments`,
      ),
    ]);

    const player = mapBackendRosterMember(playerPayload.player);
    const recentChanges = mapBackendRecentChanges(recentChangesPayload);
    const assessments = mapBackendAssessments(assessmentsPayload);
    const pendingItems = assessments.filter((assessment) => assessment.status === "pending").length;
    const latestChangeTotal = recentChanges.reduce((total, change) => total + change.worthImpact, 0);

    return {
      player,
      team: toTeamShape(String(currentTeam.id), resolvedLeagueId, currentTeam.name),
      isOnRoster: true,
      stats: {
        currentWorth: player.worth,
        seasonPoints: player.points,
        recentChangePercent: Number(
          ((latestChangeTotal / Math.max(player.worth - latestChangeTotal, 1)) * 100).toFixed(1),
        ),
        pendingItems,
      },
      recentChanges,
      assessments,
    };
  } catch {
    return getRosterPlayerDetail(userId);
  }
}

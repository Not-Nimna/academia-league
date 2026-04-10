import { authenticatedJsonFetch } from "@/lib/api/authenticated-fetch";
import { getPublicApiBaseUrl } from "@/lib/api/public-api-base";
import { readLeaguesAuthSession } from "@/lib/features/leagues/api";

import type { SubmissionRecord, SubmissionRequest } from "./types";

type BackendSubmissionRecord = {
  id?: string | number;
  assignment_id?: string | number;
  assignmentId?: string | number;
  player_id?: string | number;
  playerId?: string | number;
  player_user_id?: string | number;
  playerUserId?: string | number;
  submitted_by?: string | number;
  submittedBy?: string | number;
  evidence_url?: string;
  evidenceUrl?: string;
  raw_score?: number | string;
  score?: number | string;
  status?: string;
  submitted_at?: string;
  submittedAt?: string;
  reviewed_at?: string;
  reviewedAt?: string;
  reviewer_name?: string;
  reviewedBy?: string;
  review_note?: string;
  rejectionReason?: string;
  assignment_name?: string;
  assignment_component?: string;
  assignmentComponent?: string;
  assignment_weight?: number | string | null;
  assignmentWeight?: number | string | null;
  course_name?: string;
  courseName?: string;
  course_code?: string;
  courseCode?: string;
  student_name?: string;
  studentName?: string;
  derived_grade?: string;
  grade?: string;
  league_id?: string | number;
  leagueId?: string | number;
  league_name?: string | null;
  leagueName?: string | null;
  evidence_name?: string;
  evidenceName?: string;
  points_earned?: number | string | null;
  pointsEarned?: number | string | null;
  previous_points_earned?: number | string | null;
  previousPointsEarned?: number | string | null;
  net_worth?: number | string | null;
  netWorth?: number | string | null;
  net_worth_before?: number | string | null;
  netWorthBefore?: number | string | null;
  previous_net_worth?: number | string | null;
  previousNetWorth?: number | string | null;
};

type BackendSubmissionRequest = {
  assignment_id?: string | number;
  assignmentId?: string | number;
  assignment_name?: string;
  assignmentName?: string;
  course_code?: string;
  courseCode?: string;
  component?: string;
  due_date?: string;
  dueDate?: string;
  max_score?: number | string;
  maxScore?: number | string;
  weight?: number | string;
  status?: string;
  submission_id?: string | number | null;
  submissionId?: string | number | null;
  raw_score?: number | string | null;
  currentScore?: number | string | null;
  submitted_at?: string;
  submittedAt?: string;
  review_note?: string;
  reviewNote?: string;
  can_upload?: boolean;
  canUpload?: boolean;
};

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseEvidenceName(evidenceUrl: string, fallback?: string) {
  if (!evidenceUrl) {
    return fallback ?? "";
  }

  try {
    const parsedUrl = new URL(evidenceUrl, "http://localhost");
    const lastSegment = parsedUrl.pathname.split("/").filter(Boolean).pop() ?? "";
    if (!lastSegment) {
      return fallback ?? "View evidence";
    }

    const decoded = decodeURIComponent(lastSegment);
    const cleaned = decoded.replace(/^\d+-\d+-/, "");
    return cleaned || fallback || "View evidence";
  } catch {
    const lastSegment = evidenceUrl.split("/").filter(Boolean).pop() ?? "";
    const cleaned = decodeURIComponent(lastSegment).replace(/^\d+-\d+-/, "");
    return cleaned || fallback || "View evidence";
  }
}

function mapSubmission(rawSubmission: BackendSubmissionRecord): SubmissionRecord {
  const courseCode =
    typeof rawSubmission.course_code === "string"
      ? rawSubmission.course_code
      : typeof rawSubmission.courseCode === "string"
        ? rawSubmission.courseCode
        : "Course";

  const courseName =
    typeof rawSubmission.course_name === "string"
      ? rawSubmission.course_name
      : typeof rawSubmission.assignment_name === "string"
        ? rawSubmission.assignment_name
        : typeof rawSubmission.courseName === "string"
          ? rawSubmission.courseName
          : "Assessment";

  return {
    id: String(rawSubmission.id ?? ""),
    assignmentId: String(rawSubmission.assignment_id ?? rawSubmission.assignmentId ?? ""),
    playerId: String(rawSubmission.player_id ?? rawSubmission.playerId ?? ""),
    playerUserId: String(rawSubmission.player_user_id ?? rawSubmission.playerUserId ?? ""),
    submittedBy: String(rawSubmission.submitted_by ?? rawSubmission.submittedBy ?? ""),
    studentName:
      typeof rawSubmission.student_name === "string"
        ? rawSubmission.student_name
        : typeof rawSubmission.studentName === "string"
          ? rawSubmission.studentName
          : "Participant",
    courseCode,
    courseName,
    assignmentComponent:
      typeof rawSubmission.assignment_component === "string"
        ? rawSubmission.assignment_component
        : typeof rawSubmission.assignmentComponent === "string"
          ? rawSubmission.assignmentComponent
          : null,
    assignmentWeight:
      rawSubmission.assignment_weight != null || rawSubmission.assignmentWeight != null
        ? toNumber(rawSubmission.assignment_weight ?? rawSubmission.assignmentWeight, 0)
        : null,
    course: `${courseCode} - ${courseName}`,
    grade:
      typeof rawSubmission.derived_grade === "string"
        ? rawSubmission.derived_grade
        : typeof rawSubmission.grade === "string"
          ? rawSubmission.grade
          : "Pending",
    score: Number(rawSubmission.raw_score ?? rawSubmission.score ?? 0),
    evidenceUrl:
      typeof rawSubmission.evidence_url === "string"
        ? rawSubmission.evidence_url
        : typeof rawSubmission.evidenceUrl === "string"
          ? rawSubmission.evidenceUrl
          : "",
    evidenceName:
      typeof rawSubmission.evidence_name === "string"
        ? rawSubmission.evidence_name
        : typeof rawSubmission.evidenceName === "string"
          ? rawSubmission.evidenceName
          : parseEvidenceName(
              typeof rawSubmission.evidence_url === "string"
                ? rawSubmission.evidence_url
                : typeof rawSubmission.evidenceUrl === "string"
                  ? rawSubmission.evidenceUrl
                  : "",
            ),
    status:
      rawSubmission.status === "approved" || rawSubmission.status === "rejected"
        ? rawSubmission.status
        : "pending",
    submittedAt: String(rawSubmission.submitted_at ?? rawSubmission.submittedAt ?? ""),
    reviewedAt:
      typeof rawSubmission.reviewed_at === "string"
        ? rawSubmission.reviewed_at
        : typeof rawSubmission.reviewedAt === "string"
          ? rawSubmission.reviewedAt
          : undefined,
    reviewedBy:
      typeof rawSubmission.reviewer_name === "string"
        ? rawSubmission.reviewer_name
        : typeof rawSubmission.reviewedBy === "string"
          ? rawSubmission.reviewedBy
          : undefined,
    rejectionReason:
      typeof rawSubmission.review_note === "string"
        ? rawSubmission.review_note
        : typeof rawSubmission.rejectionReason === "string"
          ? rawSubmission.rejectionReason
          : undefined,
    leagueId: String(rawSubmission.league_id ?? rawSubmission.leagueId ?? ""),
    leagueName:
      typeof rawSubmission.league_name === "string"
        ? rawSubmission.league_name
        : typeof rawSubmission.leagueName === "string"
          ? rawSubmission.leagueName
          : null,
    pointsEarned:
      rawSubmission.points_earned != null || rawSubmission.pointsEarned != null
        ? toNumber(rawSubmission.points_earned ?? rawSubmission.pointsEarned, 0)
        : null,
    previousPointsEarned:
      rawSubmission.previous_points_earned != null || rawSubmission.previousPointsEarned != null
        ? toNumber(rawSubmission.previous_points_earned ?? rawSubmission.previousPointsEarned, 0)
        : null,
    netWorthAfter:
      rawSubmission.net_worth != null || rawSubmission.netWorth != null
        ? toNumber(rawSubmission.net_worth ?? rawSubmission.netWorth, 0)
        : null,
    netWorthBefore:
      rawSubmission.net_worth_before != null || rawSubmission.netWorthBefore != null
        ? toNumber(rawSubmission.net_worth_before ?? rawSubmission.netWorthBefore, 0)
        : null,
    previousNetWorth:
      rawSubmission.previous_net_worth != null || rawSubmission.previousNetWorth != null
        ? toNumber(rawSubmission.previous_net_worth ?? rawSubmission.previousNetWorth, 0)
        : null,
  };
}

function mapSubmissionRequest(rawRequest: BackendSubmissionRequest): SubmissionRequest {
  const rawStatus = String(rawRequest.status ?? "not_submitted");
  const status =
    rawStatus === "pending" ||
    rawStatus === "approved" ||
    rawStatus === "rejected"
      ? rawStatus
      : "not_submitted";

  return {
    assignmentId: String(rawRequest.assignment_id ?? rawRequest.assignmentId ?? ""),
    assignmentName:
      typeof rawRequest.assignment_name === "string"
        ? rawRequest.assignment_name
        : typeof rawRequest.assignmentName === "string"
          ? rawRequest.assignmentName
          : "Assignment",
    courseCode:
      typeof rawRequest.course_code === "string"
        ? rawRequest.course_code
        : typeof rawRequest.courseCode === "string"
          ? rawRequest.courseCode
          : "Course",
    component: String(rawRequest.component ?? "assignment"),
    dueDate: String(rawRequest.due_date ?? rawRequest.dueDate ?? ""),
    maxScore: toNumber(rawRequest.max_score ?? rawRequest.maxScore, 100),
    weight: toNumber(rawRequest.weight, 1),
    status,
    submissionId:
      rawRequest.submission_id != null || rawRequest.submissionId != null
        ? String(rawRequest.submission_id ?? rawRequest.submissionId)
        : undefined,
    currentScore:
      rawRequest.raw_score != null || rawRequest.currentScore != null
        ? toNumber(rawRequest.raw_score ?? rawRequest.currentScore)
        : undefined,
    submittedAt:
      typeof rawRequest.submitted_at === "string"
        ? rawRequest.submitted_at
        : typeof rawRequest.submittedAt === "string"
          ? rawRequest.submittedAt
          : undefined,
    reviewNote:
      typeof rawRequest.review_note === "string"
        ? rawRequest.review_note
        : typeof rawRequest.reviewNote === "string"
          ? rawRequest.reviewNote
          : undefined,
    canUpload:
      typeof rawRequest.can_upload === "boolean"
        ? rawRequest.can_upload
        : typeof rawRequest.canUpload === "boolean"
          ? rawRequest.canUpload
          : status !== "approved",
  };
}

function buildAbsoluteEvidenceUrl(evidenceUrl: string) {
  const base = getPublicApiBaseUrl();
  if (!evidenceUrl) {
    return "";
  }

  if (/^(?:https?:|data:)/i.test(evidenceUrl)) {
    return evidenceUrl;
  }

  return `${base}${evidenceUrl.startsWith("/") ? evidenceUrl : `/${evidenceUrl}`}`;
}

export async function getMySubmissionsForLeague(leagueId: string): Promise<SubmissionRecord[]> {
  const payload = await authenticatedJsonFetch<{ submissions: BackendSubmissionRecord[] }>(
    `/api/v1/leagues/${leagueId}/submissions?mine=true`,
  );

  return (payload.submissions ?? []).map(mapSubmission);
}

export async function getTeamSubmissions(teamId: string): Promise<SubmissionRecord[]> {
  const payload = await authenticatedJsonFetch<{ submissions: BackendSubmissionRecord[] }>(
    `/api/v1/teams/${teamId}/submissions`,
  );

  return (payload.submissions ?? []).map(mapSubmission);
}

export async function getSubmissionRequestsForLeague(
  leagueId: string,
): Promise<SubmissionRequest[]> {
  const payload = await authenticatedJsonFetch<{ requests: BackendSubmissionRequest[] }>(
    `/api/v1/leagues/${leagueId}/submissions/requests`,
  );

  return (payload.requests ?? []).map(mapSubmissionRequest);
}

export async function uploadSubmissionEvidence(
  leagueId: string,
  input: {
    assignmentId: string;
    rawScore: number;
    file: File;
  },
): Promise<SubmissionRecord> {
  const session = readLeaguesAuthSession();
  if (!session?.token) {
    throw new Error("You must be signed in to submit evidence.");
  }

  const formData = new FormData();
  formData.append("assignmentId", input.assignmentId);
  formData.append("rawScore", String(input.rawScore));
  formData.append("evidence", input.file);

  const response = await fetch(
    `${getPublicApiBaseUrl()}/api/v1/leagues/${leagueId}/submissions`,
    {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
      body: formData,
    },
  );

  const text = await response.text();
  let payload: { submission?: BackendSubmissionRecord; error?: string } = {};

  try {
    payload = text
      ? (JSON.parse(text) as { submission?: BackendSubmissionRecord; error?: string })
      : {};
  } catch {
    payload = {};
  }

  if (!response.ok || !payload.submission) {
    throw new Error(payload.error || "Could not upload evidence.");
  }

  return mapSubmission(payload.submission);
}

export async function openSubmissionEvidence(evidenceUrl: string): Promise<void> {
  if (!evidenceUrl) {
    return;
  }

  if (/^(?:https?:|data:)/i.test(evidenceUrl)) {
    window.open(evidenceUrl, "_blank", "noopener,noreferrer");
    return;
  }

  const session = readLeaguesAuthSession();
  if (!session?.token) {
    throw new Error("You must be signed in to open evidence.");
  }

  const response = await fetch(buildAbsoluteEvidenceUrl(evidenceUrl), {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    let payload: { error?: string } = {};

    try {
      payload = text ? (JSON.parse(text) as { error?: string }) : {};
    } catch {
      payload = {};
    }

    throw new Error(payload.error || "Could not open evidence.");
  }

  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);
  const openedWindow = window.open(objectUrl, "_blank", "noopener,noreferrer");

  if (!openedWindow) {
    window.location.assign(objectUrl);
  }

  window.setTimeout(() => {
    window.URL.revokeObjectURL(objectUrl);
  }, 60_000);
}

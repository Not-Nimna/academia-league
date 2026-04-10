import type { Notification } from "@/lib/features/notifications/types";

/** Shape of one row from GET /api/v1/activity (backend mapSubmissionRow). */
export type SubmissionActivityRow = {
  id: number;
  assignment_id?: number;
  league_id?: number;
  league_name?: string | null;
  assignment_name?: string;
  course_code?: string | null;
  raw_score?: number | string | null;
  derived_grade?: string;
  review_note?: string | null;
  reviewed_at?: string | null;
  submitted_at?: string | null;
  reviewer_name?: string | null;
};

function asSubmissionRow(row: Record<string, unknown>): SubmissionActivityRow {
  const id = Number(row.id);
  return {
    id: Number.isFinite(id) ? id : 0,
    assignment_id:
      row.assignment_id != null ? Number(row.assignment_id) : undefined,
    league_id: row.league_id != null ? Number(row.league_id) : undefined,
    league_name:
      row.league_name != null ? String(row.league_name) : undefined,
    assignment_name:
      row.assignment_name != null ? String(row.assignment_name) : undefined,
    course_code:
      row.course_code != null ? String(row.course_code) : undefined,
    raw_score: row.raw_score as SubmissionActivityRow["raw_score"],
    derived_grade:
      row.derived_grade != null ? String(row.derived_grade) : undefined,
    review_note:
      row.review_note != null ? String(row.review_note) : undefined,
    reviewed_at:
      row.reviewed_at != null ? String(row.reviewed_at) : undefined,
    submitted_at:
      row.submitted_at != null ? String(row.submitted_at) : undefined,
    reviewer_name:
      row.reviewer_name != null ? String(row.reviewer_name) : undefined,
  };
}

export function mapSubmissionActivityToNotification(
  raw: Record<string, unknown>,
  userId: string,
): Notification {
  const row = asSubmissionRow(raw);
  const assignmentName = row.assignment_name?.trim() || "Assignment";
  const coursePrefix = row.course_code?.trim()
    ? `${row.course_code.trim()} — `
    : "";
  const derivedGrade = row.derived_grade?.trim() || "Pending";
  const scorePart =
    row.raw_score != null && String(row.raw_score).length > 0
      ? `Score: ${row.raw_score}/100 (${derivedGrade}).`
      : `Grade: ${derivedGrade}.`;
  const leaguePart =
    row.league_name != null && row.league_name.trim().length > 0
      ? ` League: ${row.league_name.trim()}.`
      : row.league_id != null
        ? ` League #${row.league_id}.`
        : "";
  const reviewerPart = row.reviewer_name?.trim()
    ? ` Reviewed by ${row.reviewer_name.trim()}.`
    : "";
  const notePart =
    row.review_note?.trim() != null && row.review_note.trim().length > 0
      ? ` Note: ${row.review_note.trim()}.`
      : "";

  const createdAt =
    (row.reviewed_at && row.reviewed_at.length > 0
      ? row.reviewed_at
      : null) ||
    (row.submitted_at && row.submitted_at.length > 0
      ? row.submitted_at
      : null) ||
    new Date().toISOString();

  return {
    id: `submission-${row.id}`,
    userId,
    type: "grade_approved",
    title: `Grade approved: ${assignmentName}`,
    message: `${coursePrefix}${assignmentName}. ${scorePart}${reviewerPart}${leaguePart}${notePart}`,
    isRead: true,
    createdAt,
    metadata: {
      submissionId: row.id,
      leagueId: row.league_id,
      assignmentId: row.assignment_id,
    },
  };
}

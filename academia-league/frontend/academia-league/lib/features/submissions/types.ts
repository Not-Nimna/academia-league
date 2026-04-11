import type { VerificationQueueItem } from "@/lib/features/leagues/types";

export interface SubmissionRecord extends VerificationQueueItem {
  assignmentId: string;
  evidenceName?: string;
  submittedBy: string;
  playerUserId: string;
  leagueId: string;
  leagueName?: string | null;
  pointsEarned?: number | null;
  netWorthAfter?: number | null;
  netWorthBefore?: number | null;
}

export type SubmissionRequestStatus =
  | "not_submitted"
  | "pending"
  | "approved"
  | "rejected";

export interface SubmissionRequest {
  assignmentId: string;
  assignmentName: string;
  courseCode: string;
  component: string;
  dueDate: string;
  maxScore: number;
  weight: number;
  status: SubmissionRequestStatus;
  submissionId?: string;
  currentScore?: number;
  submittedAt?: string;
  reviewNote?: string;
  canUpload: boolean;
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { fetchActivityById } from "@/lib/features/activity/api";
import { ACTIVITY_ROUTES } from "@/lib/features/activity/constants";
import { mapSubmissionActivityToNotification } from "@/lib/features/activity/map-to-notification";
import { formatNotificationDate } from "@/lib/features/notifications/hooks";
import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import { openSubmissionEvidence } from "@/lib/features/submissions/api";

const cardShell = "rounded-xl border bg-card p-4 shadow-sm";

export function ActivitySubmissionDetail() {
  const params = useParams();
  const submissionId = typeof params?.submissionId === "string" ? params.submissionId : "";
  const [row, setRow] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!submissionId) {
      setError("Invalid activity.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const session = readLeaguesAuthSession();
      if (!session?.user?.id) {
        throw new Error("No authenticated session");
      }
      const data = await fetchActivityById(submissionId);
      setRow(data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not load activity.";
      setError(msg);
      setRow(null);
    } finally {
      setLoading(false);
    }
  }, [submissionId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="p-6 text-center text-muted-foreground">Loading activity…</div>
    );
  }

  if (error || !row) {
    const notFound = error === "Activity not found";
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p className={`text-center ${notFound ? "text-muted-foreground" : "text-destructive"}`}>
          {notFound ? "This activity was not found or you do not have access." : (error ?? "Something went wrong.")}
        </p>
        <div className="mt-4 flex justify-center gap-4">
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-md border px-4 py-2 text-sm font-medium"
          >
            Retry
          </button>
          <Link
            href={ACTIVITY_ROUTES.feed}
            className="rounded-md border border-primary bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Back to activity
          </Link>
        </div>
      </div>
    );
  }

  const session = readLeaguesAuthSession();
  const userId = session?.user?.id ?? "";
  const notification = mapSubmissionActivityToNotification(row, userId);
  const evidenceUrl =
    row.evidence_url != null && String(row.evidence_url).length > 0
      ? String(row.evidence_url)
      : null;
  const studentName =
    row.student_name != null ? String(row.student_name) : null;
  const handleOpenEvidence = async () => {
    if (!evidenceUrl) {
      return;
    }

    try {
      await openSubmissionEvidence(evidenceUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open evidence.");
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link
        href={ACTIVITY_ROUTES.feed}
        className="mb-6 inline-flex text-sm font-medium text-primary underline-offset-2 hover:underline"
      >
        ← Back to activity
      </Link>

      <div className={cardShell}>
        <h1 className="mb-2 text-2xl font-bold text-foreground">{notification.title}</h1>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{notification.message}</p>
        {studentName ? (
          <p className="mb-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Student:</span> {studentName}
          </p>
        ) : null}
        {evidenceUrl ? (
          <p className="mb-2 text-sm">
            <span className="font-medium text-foreground">Evidence:</span>{" "}
            <button
              type="button"
              onClick={() => void handleOpenEvidence()}
              className="text-primary underline-offset-2 hover:underline"
            >
              Open link
            </button>
          </p>
        ) : null}
        <time
          className="mt-4 block text-xs text-muted-foreground"
          dateTime={notification.createdAt}
        >
          {formatNotificationDate(notification.createdAt)}
        </time>
      </div>
    </div>
  );
}

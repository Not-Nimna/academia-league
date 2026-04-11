"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent } from "@/app/leagues/components/ui/card";
import { Input } from "@/app/leagues/components/ui/input";
import { Label } from "@/app/leagues/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/leagues/components/ui/select";
import { ADMIN_API } from "@/lib/features/admin/api";
import { useAdminVerification, useAdminWorkspace } from "@/lib/features/admin/hooks";
import { normalizeCourseList } from "@/lib/features/courses/utils";
import type { LeagueAssignment, VerificationQueueItem } from "@/lib/features/leagues/types";
import { ReviewDialog, type ReviewState } from "./components/review-dialog";
import { ReviewHistoryCard } from "./components/review-history-card";
import { VerificationQueueCard } from "./components/verification-queue-card";
import { VerificationSummary } from "./components/verification-summary";

type GradingItemDraft = {
  name: string;
  course: string;
  component: string;
  dueDate: string;
  maxScore: string;
  weight: string;
};

const initialGradingItemDraft: GradingItemDraft = {
  name: "",
  course: "",
  component: "grading_item",
  dueDate: "",
  maxScore: "100",
  weight: "1",
};

function buildInitialGradingItemDraft(course: string): GradingItemDraft {
  return {
    ...initialGradingItemDraft,
    course,
  };
}

function formatGradingDate(value: string | null) {
  if (!value) return "No due date";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function GradingPage() {
  const { selectedLeague } = useAdminWorkspace();
  const leagueId = selectedLeague?.id;
  const leagueCourses = useMemo(
    () => normalizeCourseList(selectedLeague?.courseTags ?? []),
    [selectedLeague?.courseTags],
  );
  const { history, isLoading, queue, refreshVerification } = useAdminVerification(leagueId);
  const [gradingItems, setGradingItems] = useState<LeagueAssignment[]>([]);
  const [isAssignmentsLoading, setIsAssignmentsLoading] = useState(false);
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [deletingAssignmentId, setDeletingAssignmentId] = useState<string | null>(null);
  const [gradingItemDraft, setGradingItemDraft] = useState<GradingItemDraft>(initialGradingItemDraft);
  const [reviewState, setReviewState] = useState<ReviewState | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stats = useMemo(
    () => ({
      pendingReview: queue.length,
      approved: history.filter((item) => item.status === "approved").length,
      rejected: history.filter((item) => item.status === "rejected").length,
      totalSubmissions: queue.length + history.length,
    }),
    [history, queue],
  );

  useEffect(() => {
    if (!leagueId) {
      setGradingItems([]);
      return;
    }

    let cancelled = false;
    setIsAssignmentsLoading(true);

    void ADMIN_API.getLeagueAssignments(leagueId)
      .then((items) => {
        if (!cancelled) {
          setGradingItems(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Could not load grading items");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsAssignmentsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [leagueId]);

  useEffect(() => {
    setGradingItemDraft(buildInitialGradingItemDraft(leagueCourses[0] ?? ""));
  }, [leagueCourses, leagueId]);

  if (!selectedLeague) {
    return (
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">Create or select a league to review grading submissions.</CardContent>
      </Card>
    );
  }

  const handleOpenReview = (action: ReviewState["action"], submission: VerificationQueueItem) => {
    setReviewState({ action, submission });
    setReviewNote(submission.rejectionReason ?? "");
  };

  const handleCloseReview = () => {
    if (isSubmitting) return;

    setReviewState(null);
    setReviewNote("");
  };

  const handleSubmitReview = async () => {
    if (!reviewState) return;

    setIsSubmitting(true);

    try {
      if (reviewState.action === "approve") {
        await ADMIN_API.approveSubmission(selectedLeague.id, reviewState.submission.id, reviewNote.trim() || undefined);
        toast.success(`Approved evidence for ${reviewState.submission.studentName}`);
      } else {
        await ADMIN_API.rejectSubmission(selectedLeague.id, reviewState.submission.id, reviewNote.trim() || undefined);
        toast.success(`Declined evidence for ${reviewState.submission.studentName}`);
      }

      handleCloseReview();
      await refreshVerification();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateGradingItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!leagueId) {
      return;
    }

    const name = gradingItemDraft.name.trim();
    const course = gradingItemDraft.course.trim();
    const component = gradingItemDraft.component.trim();
    const maxScore = Number(gradingItemDraft.maxScore);
    const weight = Number(gradingItemDraft.weight);
    const dueDate = gradingItemDraft.dueDate.trim() || null;

    if (!name) {
      toast.error("Enter a grading item name");
      return;
    }

    if (!component) {
      toast.error("Enter a component name");
      return;
    }

    if (leagueCourses.length > 0 && !course) {
      toast.error("Select a course for this grading item");
      return;
    }

    if (!Number.isFinite(maxScore) || maxScore <= 0) {
      toast.error("Max score must be a positive number");
      return;
    }

    if (!Number.isFinite(weight) || weight <= 0) {
      toast.error("Weight must be a positive number");
      return;
    }

    setIsCreatingItem(true);

    try {
      const createdItem = await ADMIN_API.createLeagueAssignment(leagueId, {
        name,
        course: course || null,
        component,
        maxScore,
        weight,
        dueDate,
      });

      setGradingItems((current) => [createdItem, ...current]);
      setGradingItemDraft(buildInitialGradingItemDraft(leagueCourses[0] ?? ""));
      toast.success(`Created grading item ${createdItem.name}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create grading item");
    } finally {
      setIsCreatingItem(false);
    }
  };

  const handleDeleteGradingItem = async (assignmentId: string, assignmentName: string) => {
    if (!leagueId) {
      return;
    }

    const confirmed = window.confirm(`Delete ${assignmentName}? This will also remove related submissions and points.`);
    if (!confirmed) {
      return;
    }

    setDeletingAssignmentId(assignmentId);

    try {
      await ADMIN_API.deleteLeagueAssignment(leagueId, assignmentId);
      setGradingItems((current) => current.filter((item) => item.id !== assignmentId));
      toast.success(`Deleted ${assignmentName}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete grading item");
    } finally {
      setDeletingAssignmentId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="space-y-6 px-6 py-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-slate-900">Create Grading Item</h2>
            <p className="text-sm text-slate-500">Create a grading window that prompts participants to upload evidence. Once they submit, you confirm it here.</p>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <form className="space-y-4" onSubmit={(event) => void handleCreateGradingItem(event)}>
              <div className="space-y-2">
                <Label htmlFor="grading-name">Title</Label>
                <Input
                  id="grading-name"
                  value={gradingItemDraft.name}
                  onChange={(event) => setGradingItemDraft((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Midterm"
                  className="h-11 rounded-[16px] border-[#e5ddcf] bg-white"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="grading-component">Component</Label>
                  <Input
                    id="grading-component"
                    value={gradingItemDraft.component}
                    onChange={(event) =>
                      setGradingItemDraft((current) => ({
                        ...current,
                        component: event.target.value,
                      }))
                    }
                    placeholder="assignment"
                    className="h-11 rounded-[16px] border-[#e5ddcf] bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="grading-due">Due date</Label>
                  <Input id="grading-due" type="date" value={gradingItemDraft.dueDate} onChange={(event) => setGradingItemDraft((current) => ({ ...current, dueDate: event.target.value }))} className="h-11 rounded-[16px] border-[#e5ddcf] bg-white" />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="grading-course">Course</Label>
                  <Select
                    value={gradingItemDraft.course}
                    onValueChange={(value) =>
                      setGradingItemDraft((current) => ({
                        ...current,
                        course: value,
                      }))
                    }
                    disabled={leagueCourses.length === 0}
                  >
                    <SelectTrigger
                      id="grading-course"
                      className="h-11 rounded-[16px] border-[#e5ddcf] bg-white"
                    >
                      <SelectValue placeholder="Select a league course" />
                    </SelectTrigger>
                    <SelectContent>
                      {leagueCourses.map((course) => (
                        <SelectItem key={course} value={course}>
                          {course}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {leagueCourses.length === 0 ? (
                    <p className="text-xs text-slate-500">Add league courses in League Config before creating course-specific grading items.</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grading-max-score">Max score</Label>
                  <Input
                    id="grading-max-score"
                    type="number"
                    min={1}
                    step={1}
                    value={gradingItemDraft.maxScore}
                    onChange={(event) =>
                      setGradingItemDraft((current) => ({
                        ...current,
                        maxScore: event.target.value,
                      }))
                    }
                    className="h-11 rounded-[16px] border-[#e5ddcf] bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="grading-weight">Weight</Label>
                  <Input
                    id="grading-weight"
                    type="number"
                    min={0.01}
                    step={0.01}
                    value={gradingItemDraft.weight}
                    onChange={(event) =>
                      setGradingItemDraft((current) => ({
                        ...current,
                        weight: event.target.value,
                      }))
                    }
                    className="h-11 rounded-[16px] border-[#e5ddcf] bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <span className="text-sm text-slate-500">Participants will see this item in their evidence upload queue.</span>
                <button
                  type="submit"
                  disabled={isCreatingItem}
                  className="inline-flex h-11 items-center justify-center rounded-[16px] bg-[#458bd1] px-5 text-sm font-medium text-white hover:bg-[#3b7fbe] disabled:cursor-not-allowed disabled:opacity-60">
                  {isCreatingItem ? "Creating..." : "Create Grading Item"}
                </button>
              </div>
            </form>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold tracking-[-0.02em] text-slate-900">Active Grading Items</h3>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">{gradingItems.length} total</span>
              </div>

              <div className="rounded-[20px] border border-[#e8e1d4] bg-[#faf8f4]">
                {isAssignmentsLoading ? (
                  <div className="px-4 py-8 text-sm text-slate-500">Loading grading items...</div>
                ) : gradingItems.length === 0 ? (
                  <div className="px-4 py-8 text-sm text-slate-500">No grading items yet. Create one to start an evidence upload round.</div>
                ) : (
                  <div className="space-y-3 p-4">
                    {gradingItems.map((item) => (
                      <div key={item.id} className="rounded-[16px] border border-[#e8e1d4] bg-white px-4 py-3">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-slate-900">{item.name}</p>
                            <p className="text-sm text-slate-500">
                              Due {formatGradingDate(item.dueDate)} · Max {item.maxScore} · Weight {item.weight}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {item.course ? (
                              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                {item.course}
                              </Badge>
                            ) : null}
                            <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">{item.component}</Badge>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 rounded-full border-rose-200 px-3 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                              disabled={deletingAssignmentId === item.id}
                              onClick={() => void handleDeleteGradingItem(item.id, item.name)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              {deletingAssignmentId === item.id ? 'Deleting...' : 'Delete'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <VerificationSummary pendingReview={stats.pendingReview} approved={stats.approved} rejected={stats.rejected} totalSubmissions={stats.totalSubmissions} />

      <VerificationQueueCard queue={queue} isLoading={isLoading} onReview={handleOpenReview} />

      <ReviewHistoryCard history={history} isLoading={isLoading} />

      <ReviewDialog reviewState={reviewState} reviewNote={reviewNote} isSubmitting={isSubmitting} onReviewNoteChange={setReviewNote} onClose={handleCloseReview} onSubmit={() => void handleSubmitReview()} />
    </div>
  );
}

'use client'

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Eye, FileUp, Paperclip, Upload } from "lucide-react";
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
import { Label } from "@/app/leagues/components/ui/label";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/leagues/components/ui/tabs";
import { PROFILE_ROUTES } from "@/lib/features/profile/constants";
import {
  getMySubmissionsForLeague,
  getSubmissionRequestsForLeague,
  getTeamSubmissions,
  openSubmissionEvidence,
  uploadSubmissionEvidence,
} from "@/lib/features/submissions/api";
import type {
  SubmissionRecord,
  SubmissionRequest,
  SubmissionRequestStatus,
} from "@/lib/features/submissions/types";

type GradeSubmissionsTabProps = {
  leagueId: string;
  teamId: string;
  showMySubmissions?: boolean;
};

function getStatusBadge(status: string) {
  switch (status) {
    case "approved":
      return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Approved</Badge>;
    case "pending":
      return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Pending</Badge>;
    case "rejected":
      return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getRequestBadge(status: SubmissionRequestStatus) {
  switch (status) {
    case "approved":
      return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Approved</Badge>;
    case "pending":
      return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Awaiting review</Badge>;
    case "rejected":
      return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Needs resubmission</Badge>;
    default:
      return <Badge variant="outline">Not submitted</Badge>;
  }
}

function formatSubmissionDate(value: string) {
  if (!value) {
    return "-";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value.slice(0, 10) || value;
  }

  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(parsed);
}

function formatDueDate(value: string) {
  if (!value) {
    return "No due date";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatSignedNumber(value: number) {
  return `${value >= 0 ? "+" : "-"}${Math.abs(value).toLocaleString()}`;
}

function formatCurrency(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) {
    return "—";
  }

  return `$${Number(value).toLocaleString()}`;
}

function renderPointsImpact(submission: SubmissionRecord) {
  if (submission.pointsEarned == null) {
    return <span className="text-sm text-slate-400">Pending</span>;
  }

  const gradeReason = [
    submission.grade ? `Grade ${submission.grade}` : null,
    submission.assignmentWeight != null ? `Weight ${submission.assignmentWeight}x` : null,
    submission.assignmentComponent ? submission.assignmentComponent : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-1">
      <p className="font-semibold text-slate-900">
        {formatSignedNumber(submission.pointsEarned)} pts
      </p>
      <p className="text-xs text-slate-500">
        {gradeReason || "Awarded on approval"}
      </p>
    </div>
  );
}

function renderWorthImpact(submission: SubmissionRecord) {
  if (submission.netWorthBefore == null || submission.netWorthAfter == null) {
    return <span className="text-sm text-slate-400">Pending</span>;
  }

  const delta = submission.netWorthAfter - submission.netWorthBefore;
  const previousWorthLabel =
    submission.previousNetWorth == null
      ? "First submission"
      : `Previous ${formatCurrency(submission.previousNetWorth)}`;

  return (
    <div className="space-y-1">
      <p className="font-semibold text-slate-900">
        {formatCurrency(submission.netWorthBefore)} → {formatCurrency(submission.netWorthAfter)}
      </p>
      <p className="text-xs text-slate-500">
        {formatSignedNumber(delta)} worth · {previousWorthLabel}
      </p>
    </div>
  );
}

function TableStateRow({
  colSpan,
  message,
  tone = "muted",
}: Readonly<{
  colSpan: number;
  message: string;
  tone?: "muted" | "error";
}>) {
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className={`px-6 py-10 text-center text-sm ${
          tone === "error" ? "text-rose-600" : "text-slate-500"
        }`}
      >
        {message}
      </TableCell>
    </TableRow>
  );
}

function EvidenceButton({
  submission,
  onOpen,
}: Readonly<{
  submission: SubmissionRecord;
  onOpen: (evidenceUrl: string) => Promise<void> | void;
}>) {
  if (!submission.evidenceUrl) {
    return <span className="text-sm text-slate-400">No evidence</span>;
  }

  return (
    <Button
      variant="link"
      size="sm"
      className="h-auto p-0 text-sky-600"
      onClick={() => void onOpen(submission.evidenceUrl)}
    >
      <Paperclip className="mr-1 h-3 w-3" />
      {submission.evidenceName || "View evidence"}
    </Button>
  );
}

export function GradeSubmissionsTab({
  leagueId,
  teamId,
  showMySubmissions = true,
}: GradeSubmissionsTabProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const returnTo =
    pathname +
    (searchParams.toString() ? `?${searchParams.toString()}` : "");
  const [activeTab, setActiveTab] = useState(showMySubmissions ? "my" : "team");
  const [mySubmissions, setMySubmissions] = useState<SubmissionRecord[]>([]);
  const [teamSubmissions, setTeamSubmissions] = useState<SubmissionRecord[]>([]);
  const [submissionRequests, setSubmissionRequests] = useState<SubmissionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [scoreInput, setScoreInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const uploadableRequests = useMemo(
    () => submissionRequests.filter((request) => request.canUpload),
    [submissionRequests],
  );

  const selectedRequest = useMemo(
    () =>
      uploadableRequests.find((request) => request.assignmentId === selectedAssignmentId)
      ?? submissionRequests.find((request) => request.assignmentId === selectedAssignmentId)
      ?? null,
    [selectedAssignmentId, submissionRequests, uploadableRequests],
  );

  const rejectedMySubmissions = useMemo(
    () =>
      mySubmissions.filter(
        (submission) => submission.status === "rejected" && submission.rejectionReason,
      ),
    [mySubmissions],
  );

  const resetUploadForm = useCallback(() => {
    setSelectedAssignmentId(uploadableRequests[0]?.assignmentId ?? "");
    setScoreInput("");
    setSelectedFile(null);
  }, [uploadableRequests]);

  const loadSubmissions = useCallback(async () => {
    const scopeError =
      !teamId
        ? "Team submissions are unavailable until your team has loaded."
        : showMySubmissions && !leagueId
          ? "My submissions are unavailable until a league is selected."
          : null;

    if (scopeError) {
      setError(scopeError);
      setMySubmissions([]);
      setTeamSubmissions([]);
      setSubmissionRequests([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [nextMySubmissions, nextTeamSubmissions, nextSubmissionRequests] = await Promise.all([
        showMySubmissions
          ? getMySubmissionsForLeague(leagueId)
          : Promise.resolve<SubmissionRecord[]>([]),
        getTeamSubmissions(teamId),
        showMySubmissions
          ? getSubmissionRequestsForLeague(leagueId)
          : Promise.resolve<SubmissionRequest[]>([]),
      ]);

      setMySubmissions(nextMySubmissions);
      setTeamSubmissions(nextTeamSubmissions);
      setSubmissionRequests(nextSubmissionRequests);
    } catch (nextError: unknown) {
      setError(nextError instanceof Error ? nextError.message : "Could not load submissions");
      setMySubmissions([]);
      setTeamSubmissions([]);
      setSubmissionRequests([]);
    } finally {
      setIsLoading(false);
    }
  }, [leagueId, showMySubmissions, teamId]);

  useEffect(() => {
    void loadSubmissions();
  }, [loadSubmissions]);

  const handleOpenEvidence = useCallback(async (evidenceUrl: string) => {
    try {
      await openSubmissionEvidence(evidenceUrl);
    } catch (nextError: unknown) {
      toast.error(nextError instanceof Error ? nextError.message : "Could not open evidence.");
    }
  }, []);

  const openUploadDialog = useCallback((request?: SubmissionRequest | null) => {
    const nextRequest = request ?? uploadableRequests[0] ?? null;
    if (!nextRequest) {
      return;
    }

    setSelectedAssignmentId(nextRequest.assignmentId);
    setScoreInput(
      nextRequest.currentScore != null ? String(nextRequest.currentScore) : "",
    );
    setSelectedFile(null);
    setIsUploadDialogOpen(true);
    setActiveTab("my");
  }, [uploadableRequests]);

  const handleUploadDialogChange = useCallback((open: boolean) => {
    setIsUploadDialogOpen(open);
    if (!open && !isUploading) {
      resetUploadForm();
    }
  }, [isUploading, resetUploadForm]);

  const handleAssignmentChange = useCallback((assignmentId: string) => {
    setSelectedAssignmentId(assignmentId);

    const matchingRequest = uploadableRequests.find((request) => request.assignmentId === assignmentId);
    setScoreInput(
      matchingRequest?.currentScore != null ? String(matchingRequest.currentScore) : "",
    );
  }, [uploadableRequests]);

  const handleUploadSubmit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!leagueId) {
      toast.error("Select a league before uploading evidence.");
      return;
    }

    if (!selectedAssignmentId) {
      toast.error("Choose the assignment the admin requested.");
      return;
    }

    if (!selectedFile) {
      toast.error("Select a PDF or image file to upload.");
      return;
    }

    const rawScore = Number(scoreInput);
    if (!Number.isFinite(rawScore)) {
      toast.error("Enter the grade or score shown on your document.");
      return;
    }

    if (selectedRequest && (rawScore < 0 || rawScore > selectedRequest.maxScore)) {
      toast.error(`Score must be between 0 and ${selectedRequest.maxScore}.`);
      return;
    }

    setIsUploading(true);

    try {
      await uploadSubmissionEvidence(leagueId, {
        assignmentId: selectedAssignmentId,
        rawScore,
        file: selectedFile,
      });

      toast.success(
        `Evidence submitted for ${selectedRequest?.assignmentName ?? "the selected assignment"}.`,
      );
      setIsUploadDialogOpen(false);
      resetUploadForm();
      await loadSubmissions();
    } catch (nextError: unknown) {
      toast.error(nextError instanceof Error ? nextError.message : "Could not upload evidence.");
    } finally {
      setIsUploading(false);
    }
  }, [leagueId, loadSubmissions, resetUploadForm, scoreInput, selectedAssignmentId, selectedFile, selectedRequest]);

  const renderSubmissionRequestPanel = () => (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">
              Requested Evidence Uploads
            </CardTitle>
            <p className="mt-2 text-sm text-slate-500">
              Submit the documents your league admin requested for your player profile.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => openUploadDialog()}
            disabled={isLoading || uploadableRequests.length === 0}
            className="rounded-full bg-[#458bd1] px-5 text-white hover:bg-[#3a79bb]"
          >
            <Upload className="h-4 w-4" />
            Upload evidence
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 px-6 py-6">
        {isLoading ? (
          <p className="text-sm text-slate-500">Loading requested uploads...</p>
        ) : error ? (
          <p className="text-sm text-rose-600">{error}</p>
        ) : uploadableRequests.length === 0 ? (
          <p className="text-sm text-slate-500">
            {submissionRequests.length === 0
              ? "No evidence requests are available for your account in this league yet."
              : "All requested evidence for this league has already been approved."}
          </p>
        ) : (
          uploadableRequests.map((request) => (
            <div
              key={request.assignmentId}
              className="flex flex-col gap-4 rounded-[20px] border border-[#e8e0d2] bg-[#faf8f4] p-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">
                    {request.courseCode} · {request.assignmentName}
                  </p>
                  {getRequestBadge(request.status)}
                </div>
                <p className="text-sm text-slate-500">
                  Due {formatDueDate(request.dueDate)} · Max {request.maxScore} points · Weight {request.weight}x
                </p>
                {request.reviewNote ? (
                  <p className="text-sm text-rose-600">{request.reviewNote}</p>
                ) : null}
              </div>

              <Button
                type="button"
                variant="outline"
                className="rounded-full border-[#d7cdbd]"
                onClick={() => openUploadDialog(request)}
              >
                <FileUp className="h-4 w-4" />
                {request.status === "rejected"
                  ? "Resubmit evidence"
                  : request.status === "pending"
                    ? "Replace upload"
                    : "Upload evidence"}
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );

  const renderMySubmissionTable = () => (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">
          My Grade Submissions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Course / Assessment
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Grade
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Points Impact
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Net Worth Impact
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Evidence
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Status
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Submitted
              </TableHead>
              <TableHead className="pr-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableStateRow colSpan={8} message="Loading submissions..." />
            ) : error ? (
              <TableStateRow colSpan={8} message={error} tone="error" />
            ) : mySubmissions.length === 0 ? (
              <TableStateRow
                colSpan={8}
                message="No grade submissions have been recorded for your account in this league yet."
              />
            ) : (
              mySubmissions.map((submission) => (
                <TableRow key={submission.id}>
                  <TableCell className="px-6">
                    <div>
                      <p className="font-medium text-slate-900">{submission.courseCode}</p>
                      <p className="text-sm text-slate-500">{submission.courseName}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">{submission.grade}</span>
                  </TableCell>
                  <TableCell>{renderPointsImpact(submission)}</TableCell>
                  <TableCell>{renderWorthImpact(submission)}</TableCell>
                  <TableCell>
                    <EvidenceButton submission={submission} onOpen={handleOpenEvidence} />
                  </TableCell>
                  <TableCell>{getStatusBadge(submission.status)}</TableCell>
                  <TableCell className="text-slate-500">
                    {formatSubmissionDate(submission.submittedAt)}
                  </TableCell>
                  <TableCell className="pr-6">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => void handleOpenEvidence(submission.evidenceUrl)}
                      disabled={!submission.evidenceUrl}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderRejectedSubmissionCards = () => {
    if (isLoading || error || rejectedMySubmissions.length === 0) {
      return null;
    }

    return rejectedMySubmissions.map((submission) => {
      const matchingRequest =
        submissionRequests.find((request) => request.submissionId === submission.id)
        ?? submissionRequests.find((request) => request.assignmentId === submission.assignmentId)
        ?? null;

      return (
        <Card
          key={submission.id}
          className="rounded-[24px] border-rose-200 bg-rose-50/70 py-0 shadow-sm"
        >
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10">
                  <span className="text-lg text-destructive">!</span>
                </div>
                <div>
                  <p className="font-medium text-destructive">
                    Grade Rejected - {submission.courseCode}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {submission.rejectionReason}
                  </p>
                </div>
              </div>

              {matchingRequest?.canUpload ? (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full border-rose-200 bg-white"
                  onClick={() => openUploadDialog(matchingRequest)}
                >
                  <FileUp className="h-4 w-4" />
                  Resubmit evidence
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      );
    });
  };

  const renderTeamSubmissionTable = () => (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardHeader className="border-b border-slate-200/80 px-6 py-5">
          <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">
          Team Updates
          </CardTitle>
        </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Player
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Course / Assessment
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Grade
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Points Impact
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Net Worth Impact
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Status
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Submitted
              </TableHead>
              <TableHead className="pr-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableStateRow colSpan={8} message="Loading team submissions..." />
            ) : error ? (
              <TableStateRow colSpan={8} message={error} tone="error" />
            ) : teamSubmissions.length === 0 ? (
              <TableStateRow
                colSpan={8}
                message="No grade submissions have been recorded for this team yet."
              />
            ) : (
              teamSubmissions.map((submission) => (
                <TableRow key={submission.id}>
                  <TableCell className="px-6">
                    {submission.playerUserId ? (
                      <Link
                        href={{
                          pathname: PROFILE_ROUTES.detail(submission.playerUserId),
                          query: {
                            leagueId,
                            returnTo,
                          },
                        }}
                        className="font-medium text-slate-900 transition-colors hover:text-sky-600"
                      >
                        {submission.studentName}
                      </Link>
                    ) : (
                      <span className="font-medium text-slate-900">{submission.studentName}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-slate-900">{submission.courseCode}</p>
                      <p className="text-sm text-slate-500">{submission.courseName}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">{submission.grade}</span>
                  </TableCell>
                  <TableCell>{renderPointsImpact(submission)}</TableCell>
                  <TableCell>{renderWorthImpact(submission)}</TableCell>
                  <TableCell>{getStatusBadge(submission.status)}</TableCell>
                  <TableCell className="text-slate-500">
                    {formatSubmissionDate(submission.submittedAt)}
                  </TableCell>
                  <TableCell className="pr-6">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => void handleOpenEvidence(submission.evidenceUrl)}
                      disabled={!submission.evidenceUrl}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  if (!showMySubmissions) {
    return <div className="space-y-6">{renderTeamSubmissionTable()}</div>;
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="rounded-full border border-[#ddd5c6] bg-white/92 p-1 shadow-sm">
          <TabsTrigger
            value="my"
            className="rounded-full data-[state=active]:bg-[#458bd1] data-[state=active]:text-white"
          >
            My Submissions
          </TabsTrigger>
          <TabsTrigger
            value="team"
            className="rounded-full data-[state=active]:bg-[#458bd1] data-[state=active]:text-white"
          >
            Team Updates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my" className="mt-6 space-y-6">
          {renderSubmissionRequestPanel()}
          {renderMySubmissionTable()}
          {renderRejectedSubmissionCards()}
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          {renderTeamSubmissionTable()}
        </TabsContent>
      </Tabs>

      <Dialog open={isUploadDialogOpen} onOpenChange={handleUploadDialogChange}>
        <DialogContent className="max-w-xl rounded-[28px] border-[#ddd5c6] bg-[#faf8f4] p-0">
          <DialogHeader className="border-b border-[#e5ddcf] px-6 py-5">
            <DialogTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">
              Upload grade evidence
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500">
              Submit the document your league admin requested for review.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUploadSubmit} className="space-y-5 px-6 py-6">
            <div className="space-y-2">
              <Label htmlFor="assignmentId">Assignment</Label>
              <Select value={selectedAssignmentId} onValueChange={handleAssignmentChange}>
                <SelectTrigger id="assignmentId" className="h-11 w-full rounded-[16px] border-[#e5ddcf] bg-white">
                  <SelectValue placeholder="Choose an assignment" />
                </SelectTrigger>
                <SelectContent>
                  {uploadableRequests.map((request) => (
                    <SelectItem key={request.assignmentId} value={request.assignmentId}>
                      {request.courseCode} · {request.assignmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedRequest ? (
              <div className="rounded-[18px] border border-[#e5ddcf] bg-white px-4 py-3 text-sm text-slate-600">
                <p>
                  Due {formatDueDate(selectedRequest.dueDate)} · Max {selectedRequest.maxScore} points
                </p>
                {selectedRequest.reviewNote ? (
                  <p className="mt-2 text-rose-600">{selectedRequest.reviewNote}</p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="rawScore">Score</Label>
              <Input
                id="rawScore"
                type="number"
                min={0}
                max={selectedRequest?.maxScore}
                step="0.01"
                value={scoreInput}
                onChange={(event) => setScoreInput(event.target.value)}
                className="h-11 rounded-[16px] border-[#e5ddcf] bg-white"
                placeholder="Enter the grade or score from the document"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="evidenceFile">Evidence file</Label>
              <Input
                id="evidenceFile"
                type="file"
                accept="application/pdf,image/*"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                className="h-11 rounded-[16px] border-[#e5ddcf] bg-white"
              />
              <p className="text-xs text-slate-500">
                Upload a PDF, screenshot, or photo up to 8 MB.
              </p>
              {selectedFile ? (
                <p className="text-sm font-medium text-slate-700">{selectedFile.name}</p>
              ) : null}
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full border-[#d7cdbd]"
                onClick={() => handleUploadDialogChange(false)}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isUploading || uploadableRequests.length === 0}
                className="rounded-full bg-[#458bd1] text-white hover:bg-[#3a79bb]"
              >
                {isUploading ? "Uploading..." : "Submit evidence"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

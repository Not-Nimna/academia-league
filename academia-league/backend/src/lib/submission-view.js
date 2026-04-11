function deriveEvidenceName(evidenceUrl) {
  const rawValue = String(evidenceUrl || '').trim();
  if (!rawValue) return null;

  const filenameCandidate = rawValue.split('/').filter(Boolean).pop() || rawValue;

  try {
    const decoded = decodeURIComponent(filenameCandidate.split('?')[0]);
    return decoded.replace(/^\d+-\d+-/, '') || decoded;
  } catch {
    return filenameCandidate.replace(/^\d+-\d+-/, '') || filenameCandidate;
  }
}

function isExternalEvidenceUrl(evidenceUrl) {
  const rawValue = String(evidenceUrl || '').trim();
  return rawValue.startsWith('http://') || rawValue.startsWith('https://') || rawValue.startsWith('data:');
}

function clampNonNegative(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, parsed);
}

function buildEvidenceAccessUrl(row) {
  if (!row.evidence_url) {
    return '';
  }

  if (isExternalEvidenceUrl(row.evidence_url)) {
    return row.evidence_url;
  }

  if (row.league_id && row.id) {
    return `/api/v1/leagues/${row.league_id}/submissions/${row.id}/evidence`;
  }

  return row.evidence_url;
}

function deriveGrade(rawScore) {
  const score = Number(rawScore);
  if (Number.isNaN(score)) return 'Pending';
  if (score >= 97) return 'A+';
  if (score >= 93) return 'A';
  if (score >= 90) return 'A-';
  if (score >= 87) return 'B+';
  if (score >= 83) return 'B';
  if (score >= 80) return 'B-';
  if (score >= 77) return 'C+';
  if (score >= 73) return 'C';
  if (score >= 70) return 'C-';
  if (score >= 60) return 'D';
  return 'F';
}

function mapSubmissionRow(row) {
  const pointsEarned =
    row.points_earned === null || row.points_earned === undefined
      ? null
      : clampNonNegative(row.points_earned);
  const previousPointsEarned =
    row.previous_points_earned === null || row.previous_points_earned === undefined
      ? null
      : clampNonNegative(row.previous_points_earned);
  const netWorthAfter =
    row.net_worth === null || row.net_worth === undefined
      ? null
      : clampNonNegative(row.net_worth);
  const previousNetWorth =
    row.previous_net_worth === null || row.previous_net_worth === undefined
      ? null
      : clampNonNegative(row.previous_net_worth);
  const netWorthBefore =
    previousNetWorth === null
      ? (row.player_valuation === null || row.player_valuation === undefined
        ? null
        : clampNonNegative(row.player_valuation))
      : previousNetWorth;

  return {
    id: row.id,
    assignment_id: row.assignment_id,
    player_id: row.player_id,
    player_user_id: row.player_user_id,
    submitted_by: row.submitted_by,
    evidence_url: buildEvidenceAccessUrl(row),
    evidence_name: deriveEvidenceName(row.evidence_url),
    raw_score: row.raw_score,
    status: row.status,
    submitted_at: row.submitted_at,
    reviewed_at: row.reviewed_at,
    reviewed_by: row.reviewed_by,
    review_note: row.review_note,
    assignment_name: row.assignment_name,
    assignment_component: row.assignment_component,
    assignment_weight: row.assignment_weight,
    course_code: row.course_code,
    course_name: row.assignment_name,
    student_name: row.player_display_name || row.submitter_name || 'Participant',
    reviewer_name: row.reviewer_name,
    derived_grade: deriveGrade(row.raw_score),
    league_id: row.league_id,
    league_name: row.league_name ?? null,
    points_earned: pointsEarned,
    previous_points_earned: previousPointsEarned,
    net_worth: netWorthAfter,
    net_worth_before: netWorthBefore,
    previous_net_worth: previousNetWorth,
  };
}

/** Columns + joins used when listing or loading submissions for API responses. */
const SUBMISSION_LIST_SELECT = `SELECT s.*,
            a.league_id,
            a.name AS assignment_name,
            a.component AS assignment_component,
            a.weight AS assignment_weight,
            p.user_id AS player_user_id,
            COALESCE(a.course_tag, p.course) AS course_code,
            p.display_name AS player_display_name,
            p.valuation AS player_valuation,
            submitter.display_name AS submitter_name,
            reviewer.display_name AS reviewer_name,
            lg.name AS league_name,
            pts.team_id,
            pts.points_earned,
            pts.net_worth,
            LAG(pts.points_earned) OVER (
              PARTITION BY s.player_id
              ORDER BY s.submitted_at, s.id
            ) AS previous_points_earned,
            LAG(pts.net_worth) OVER (
              PARTITION BY s.player_id
              ORDER BY s.submitted_at, s.id
            ) AS previous_net_worth
       FROM submissions s
       JOIN assignments a ON a.id = s.assignment_id
       JOIN players p ON p.id = s.player_id
       JOIN leagues lg ON lg.id = a.league_id
       LEFT JOIN points pts
         ON pts.player_id = s.player_id
        AND pts.assignment_id = s.assignment_id
       LEFT JOIN users submitter ON submitter.id = s.submitted_by
       LEFT JOIN users reviewer ON reviewer.id = s.reviewed_by`;

module.exports = {
  deriveGrade,
  deriveEvidenceName,
  isExternalEvidenceUrl,
  mapSubmissionRow,
  SUBMISSION_LIST_SELECT,
};

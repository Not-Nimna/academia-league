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
  return {
    id: row.id,
    assignment_id: row.assignment_id,
    player_id: row.player_id,
    submitted_by: row.submitted_by,
    evidence_url: row.evidence_url,
    raw_score: row.raw_score,
    status: row.status,
    submitted_at: row.submitted_at,
    reviewed_at: row.reviewed_at,
    reviewed_by: row.reviewed_by,
    review_note: row.review_note,
    assignment_name: row.assignment_name,
    course_code: row.course_code,
    course_name: row.assignment_name,
    student_name: row.player_display_name || row.submitter_name || 'Participant',
    reviewer_name: row.reviewer_name,
    derived_grade: deriveGrade(row.raw_score),
    league_id: row.league_id,
    league_name: row.league_name ?? null,
  };
}

/** Columns + joins used when listing or loading submissions for API responses. */
const SUBMISSION_LIST_SELECT = `SELECT s.*,
            a.league_id,
            a.name AS assignment_name,
            a.component AS assignment_component,
            p.course AS course_code,
            p.display_name AS player_display_name,
            submitter.display_name AS submitter_name,
            reviewer.display_name AS reviewer_name,
            lg.name AS league_name
       FROM submissions s
       JOIN assignments a ON a.id = s.assignment_id
       JOIN players p ON p.id = s.player_id
       JOIN leagues lg ON lg.id = a.league_id
       LEFT JOIN users submitter ON submitter.id = s.submitted_by
       LEFT JOIN users reviewer ON reviewer.id = s.reviewed_by`;

module.exports = {
  deriveGrade,
  mapSubmissionRow,
  SUBMISSION_LIST_SELECT,
};

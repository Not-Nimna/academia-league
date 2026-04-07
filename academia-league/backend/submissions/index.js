const router = require('express').Router({ mergeParams: true });

const pool = require('../db');
const { verifyToken } = require('../middleware/auth');

async function getLeagueMembership(leagueId, userId) {
  const result = await pool.query(
    'SELECT * FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );
  return result.rows[0] || null;
}

async function requireAdminAccess(leagueId, userId) {
  const membership = await getLeagueMembership(leagueId, userId);
  return membership && membership.role === 'admin' ? membership : null;
}

async function fetchSubmission(submissionId, leagueId) {
  const result = await pool.query(
    `SELECT s.*,
            a.league_id,
            a.name AS assignment_name,
            a.component AS assignment_component,
            p.user_id AS player_user_id,
            p.course AS course_code,
            p.display_name AS player_display_name,
            submitter.display_name AS submitter_name,
            reviewer.display_name AS reviewer_name
       FROM submissions s
       JOIN assignments a ON a.id = s.assignment_id
       JOIN players p ON p.id = s.player_id
       LEFT JOIN users submitter ON submitter.id = s.submitted_by
       LEFT JOIN users reviewer ON reviewer.id = s.reviewed_by
      WHERE s.id = $1
        AND a.league_id = $2`,
    [submissionId, leagueId]
  );

  return result.rows[0] || null;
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

async function insertSubmissionNotification(client, submission, status) {
  const title =
    status === 'approved' ? 'Evidence Submission Approved' : 'Evidence Submission Declined';
  const body =
    status === 'approved'
      ? `Your evidence for ${submission.assignment_name} was approved.`
      : `Your evidence for ${submission.assignment_name} was declined.`;

  await client.query(
    `INSERT INTO notifications (user_id, league_id, type, recipient_role, title, body, action_url, metadata)
     VALUES ($1, $2, $3, 'participant', $4, $5, $6, $7::jsonb)`,
    [
      submission.submitted_by,
      submission.league_id,
      status === 'approved' ? 'grade_approved' : 'grade_rejected',
      title,
      body,
      '/notifications',
      JSON.stringify({
        submission_id: submission.id,
        assignment_id: submission.assignment_id,
        assignment_name: submission.assignment_name,
        status,
      }),
    ]
  );
}

async function insertSubmissionActivity(client, leagueId, actorId, submissionId, action, assignmentName) {
  await client.query(
    `INSERT INTO activity_feed (league_id, actor_id, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, $3, 'submission', $4, $5::jsonb)`,
    [
      leagueId,
      actorId,
      action,
      submissionId,
      JSON.stringify({ assignment_name: assignmentName }),
    ]
  );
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
  };
}

// GET /api/v1/submissions
// GET /api/v1/teams/:teamId/submissions
// GET /api/v1/leagues/:leagueId/submissions
router.get('/', verifyToken, async (req, res) => {
  try {
    if (!req.params.leagueId) {
      return res.status(400).json({ error: 'leagueId route parameter is required for this view' });
    }

    const membership = await getLeagueMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const { status } = req.query;
    const values = [req.params.leagueId];
    let statusSql = '';

    if (status === 'pending') {
      values.push('pending');
      statusSql = ` AND s.status = $${values.length}`;
    } else if (status === 'reviewed') {
      statusSql = ` AND s.status IN ('approved', 'rejected')`;
    } else if (typeof status === 'string' && status) {
      values.push(status);
      statusSql = ` AND s.status = $${values.length}`;
    }

    const result = await pool.query(
      `SELECT s.*,
              a.league_id,
              a.name AS assignment_name,
              a.component AS assignment_component,
              p.course AS course_code,
              p.display_name AS player_display_name,
              submitter.display_name AS submitter_name,
              reviewer.display_name AS reviewer_name
         FROM submissions s
         JOIN assignments a ON a.id = s.assignment_id
         JOIN players p ON p.id = s.player_id
         LEFT JOIN users submitter ON submitter.id = s.submitted_by
         LEFT JOIN users reviewer ON reviewer.id = s.reviewed_by
        WHERE a.league_id = $1${statusSql}
        ORDER BY s.submitted_at DESC, s.id DESC`,
      values
    );

    res.json({ submissions: result.rows.map((row) => mapSubmissionRow(row)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/submissions
router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/submissions/:submissionId/approve
router.post('/:submissionId/approve', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    if (!req.params.leagueId) {
      return res.status(400).json({ error: 'leagueId route parameter is required for this action' });
    }

    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const submission = await fetchSubmission(req.params.submissionId, req.params.leagueId);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE submissions
          SET status = 'approved',
              reviewed_by = $1,
              review_note = $2,
              reviewed_at = NOW()
        WHERE id = $3
        RETURNING *`,
      [req.user.id, req.body.note || null, submission.id]
    );

    const updatedSubmission = {
      ...submission,
      ...result.rows[0],
      reviewer_name: req.user.display_name,
    };

    await insertSubmissionNotification(client, updatedSubmission, 'approved');
    await insertSubmissionActivity(
      client,
      submission.league_id,
      req.user.id,
      submission.id,
      'submission_approved',
      submission.assignment_name
    );

    await client.query('COMMIT');
    res.json({ submission: mapSubmissionRow(updatedSubmission) });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/submissions/:submissionId/reject
router.post('/:submissionId/reject', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    if (!req.params.leagueId) {
      return res.status(400).json({ error: 'leagueId route parameter is required for this action' });
    }

    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const submission = await fetchSubmission(req.params.submissionId, req.params.leagueId);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE submissions
          SET status = 'rejected',
              reviewed_by = $1,
              review_note = $2,
              reviewed_at = NOW()
        WHERE id = $3
        RETURNING *`,
      [req.user.id, req.body.note || null, submission.id]
    );

    const updatedSubmission = {
      ...submission,
      ...result.rows[0],
      reviewer_name: req.user.display_name,
    };

    await insertSubmissionNotification(client, updatedSubmission, 'rejected');
    await insertSubmissionActivity(
      client,
      submission.league_id,
      req.user.id,
      submission.id,
      'submission_rejected',
      submission.assignment_name
    );

    await client.query('COMMIT');
    res.json({ submission: mapSubmissionRow(updatedSubmission) });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/v1/submissions/:submissionId
router.get('/:submissionId', verifyToken, async (req, res) => {
  try {
    if (!req.params.leagueId) {
      return res.status(400).json({ error: 'leagueId route parameter is required for this view' });
    }

    const membership = await getLeagueMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const submission = await fetchSubmission(req.params.submissionId, req.params.leagueId);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    res.json({ submission: mapSubmissionRow(submission) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/submissions/:submissionId
router.patch('/:submissionId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/submissions/:submissionId
router.delete('/:submissionId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

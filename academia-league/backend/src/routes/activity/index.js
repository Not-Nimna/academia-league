const express = require('express');

const pool = require('../../db');
const { mapSubmissionRow, SUBMISSION_LIST_SELECT } = require('../../lib/submission-view');
const { verifyToken } = require('../../middleware/auth');

async function getLeagueMembership(leagueId, userId) {
  const result = await pool.query(
    'SELECT * FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );
  return result.rows[0] || null;
}

function formatSubmissionActivity(row) {
  const assignmentName = String(row.assignment_name || 'Assignment').trim();
  const coursePrefix = row.course_code ? `${String(row.course_code).trim()} - ` : '';
  const derivedGrade = String(row.derived_grade || 'Pending').trim();
  const scorePart =
    row.raw_score !== null && row.raw_score !== undefined && String(row.raw_score).length > 0
      ? `Score: ${row.raw_score}/100 (${derivedGrade}).`
      : `Grade: ${derivedGrade}.`;
  const leaguePart =
    row.league_name && String(row.league_name).trim().length > 0
      ? ` League: ${String(row.league_name).trim()}.`
      : row.league_id
        ? ` League #${row.league_id}.`
        : '';
  const reviewerPart =
    row.reviewer_name && String(row.reviewer_name).trim().length > 0
      ? ` Reviewed by ${String(row.reviewer_name).trim()}.`
      : '';
  const notePart =
    row.review_note && String(row.review_note).trim().length > 0
      ? ` Note: ${String(row.review_note).trim()}.`
      : '';

  return {
    id: `submission-${row.id}`,
    type: 'grade_approved',
    title: `Grade approved: ${assignmentName}`,
    message: `${coursePrefix}${assignmentName}. ${scorePart}${reviewerPart}${leaguePart}${notePart}`,
    is_read: true,
    created_at: row.reviewed_at || row.submitted_at || new Date().toISOString(),
    metadata: {
      submissionId: row.id,
      leagueId: row.league_id,
      assignmentId: row.assignment_id,
    },
  };
}

function formatNotificationActivity(row) {
  return {
    id: `notification-${row.id}`,
    type: row.type,
    title: row.title,
    message: row.body || row.message || '',
    is_read: Boolean(row.is_read),
    created_at: row.created_at,
    metadata: {
      ...(row.metadata || {}),
      notificationId: row.id,
    },
  };
}

const leagueActivityRouter = express.Router({ mergeParams: true });

// GET /api/v1/leagues/:leagueId/activity
leagueActivityRouter.get('/', verifyToken, async (req, res) => {
  try {
    const leagueId = parseInt(req.params.leagueId, 10);
    if (Number.isNaN(leagueId)) {
      return res.status(400).json({ error: 'Invalid league id' });
    }

    const membership = await getLeagueMembership(leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT af.*,
              COALESCE(u.display_name, 'System') AS actor_name
         FROM activity_feed af
         LEFT JOIN users u ON u.id = af.actor_id
        WHERE af.league_id = $1
        ORDER BY af.created_at DESC`,
      [leagueId]
    );

    const activity = result.rows.map((row) => ({
      id: row.id,
      league_id: row.league_id,
      activity_type: row.action,
      actor_name: row.actor_name,
      description: String(row.action || '')
        .split('_')
        .map((segment) => segment[0]?.toUpperCase() + segment.slice(1))
        .join(' '),
      details: row.metadata ? JSON.stringify(row.metadata) : null,
      created_at: row.created_at,
    }));

    res.json({ activity });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/activity/:activityId
leagueActivityRouter.get('/:activityId', verifyToken, async (req, res) => {
  try {
    const leagueId = parseInt(req.params.leagueId, 10);
    const activityId = parseInt(req.params.activityId, 10);
    if (Number.isNaN(leagueId) || Number.isNaN(activityId)) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    const membership = await getLeagueMembership(leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT af.*,
              COALESCE(u.display_name, 'System') AS actor_name
         FROM activity_feed af
         LEFT JOIN users u ON u.id = af.actor_id
        WHERE af.id = $1
          AND af.league_id = $2`,
      [activityId, leagueId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    const row = result.rows[0];
    res.json({
      activity: {
        id: row.id,
        league_id: row.league_id,
        activity_type: row.action,
        actor_name: row.actor_name,
        description: String(row.action || '')
          .split('_')
          .map((segment) => segment[0]?.toUpperCase() + segment.slice(1))
          .join(' '),
        details: row.metadata ? JSON.stringify(row.metadata) : null,
        created_at: row.created_at,
        actor_id: row.actor_id,
        entity_type: row.entity_type,
        entity_id: row.entity_id,
        metadata: row.metadata,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const userActivityRouter = express.Router();

// GET /api/v1/activity — approved submissions submitted by current user, leagues they belong to
userActivityRouter.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const [submissionResult, notificationResult] = await Promise.all([
      pool.query(
        `${SUBMISSION_LIST_SELECT}
          INNER JOIN league_memberships lm ON lm.league_id = a.league_id AND lm.user_id = $1
          WHERE s.submitted_by = $1
            AND s.status = 'approved'
          ORDER BY COALESCE(s.reviewed_at, s.submitted_at) DESC NULLS LAST, s.id DESC`,
        [userId]
      ),
      pool.query(
        `SELECT *
           FROM notifications
          WHERE user_id = $1
          ORDER BY created_at DESC, id DESC`,
        [userId]
      ),
    ]);

    const activities = [
      ...notificationResult.rows.map(formatNotificationActivity),
      ...submissionResult.rows.map(formatSubmissionActivity),
    ].sort(
      (left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime()
    );

    res.json({ activities });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/activity/:submissionId
userActivityRouter.get('/:submissionId', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const submissionId = parseInt(req.params.submissionId, 10);
    if (Number.isNaN(submissionId)) {
      return res.status(400).json({ error: 'Invalid submission id' });
    }

    const result = await pool.query(
      `${SUBMISSION_LIST_SELECT}
        INNER JOIN league_memberships lm ON lm.league_id = a.league_id AND lm.user_id = $1
        WHERE s.id = $2
          AND s.submitted_by = $1
          AND s.status = 'approved'`,
      [userId, submissionId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    res.json({ activity: mapSubmissionRow(result.rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = { leagueActivityRouter, userActivityRouter };

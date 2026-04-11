const router = require('express').Router({ mergeParams: true });
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const pool = require('../../db');
const {
  deriveEvidenceName,
  deriveGrade,
  isExternalEvidenceUrl,
  mapSubmissionRow,
  SUBMISSION_LIST_SELECT,
} = require('../../lib/submission-view');
const { verifyToken } = require('../../middleware/auth');

const evidenceUploadRoot = path.join(__dirname, '../../../uploads');
const submissionEvidenceDir = path.join(evidenceUploadRoot, 'submissions');
fs.mkdirSync(submissionEvidenceDir, { recursive: true });

function sanitizeEvidenceFilename(filename) {
  const originalName = path.basename(String(filename || 'evidence'));
  const extension = path.extname(originalName).slice(0, 20).replace(/[^a-zA-Z0-9.]/g, '');
  const baseName = path
    .basename(originalName, extension)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  return `${baseName || 'evidence'}${extension}`;
}

function buildStoredEvidenceKey(filename) {
  return `submissions/${filename}`;
}

function resolveStoredEvidencePath(storedKey) {
  const resolvedPath = path.resolve(evidenceUploadRoot, storedKey);
  if (
    resolvedPath !== evidenceUploadRoot
    && !resolvedPath.startsWith(`${evidenceUploadRoot}${path.sep}`)
  ) {
    return null;
  }

  return resolvedPath;
}

async function removeStoredEvidenceFile(storedKey) {
  if (!storedKey || isExternalEvidenceUrl(storedKey)) {
    return;
  }

  const resolvedPath = resolveStoredEvidencePath(storedKey);
  if (!resolvedPath) {
    return;
  }

  await fs.promises.unlink(resolvedPath).catch(() => {});
}

const evidenceUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, submissionEvidenceDir);
    },
    filename: (_req, file, cb) => {
      const safeFilename = sanitizeEvidenceFilename(file.originalname || 'evidence');
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeFilename}`);
    },
  }),
  limits: {
    fileSize: 8 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype) {
      cb(new Error('Evidence file type could not be determined'));
      return;
    }

    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
      return;
    }

    cb(new Error('Evidence must be a PDF or image file'));
  },
});

async function getLeagueMembership(leagueId, userId) {
  const result = await pool.query(
    'SELECT * FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );
  return result.rows[0] || null;
}

async function getActiveLeagueMembership(leagueId, userId) {
  const result = await pool.query(
    `SELECT *
       FROM league_memberships
      WHERE league_id = $1
        AND user_id = $2
        AND status = 'active'`,
    [leagueId, userId]
  );
  return result.rows[0] || null;
}

async function requireAdminAccess(leagueId, userId) {
  const membership = await getActiveLeagueMembership(leagueId, userId);
  return membership && membership.role === 'admin' ? membership : null;
}

async function getAccessibleTeam(teamId, userId) {
  const result = await pool.query(
    `SELECT t.*
       FROM teams t
       JOIN league_memberships lm ON lm.league_id = t.league_id
      WHERE t.id = $1
        AND lm.user_id = $2
        AND lm.status = 'active'`,
    [teamId, userId]
  );

  return result.rows[0] || null;
}

async function resolveSubmissionScope(params, userId) {
  if (params.leagueId) {
    const membership = await getLeagueMembership(params.leagueId, userId);
    if (!membership) {
      return { error: { status: 403, message: 'Forbidden' } };
    }

    return {
      leagueId: String(params.leagueId),
      membership,
      team: null,
    };
  }

  if (params.teamId) {
    const team = await getAccessibleTeam(params.teamId, userId);
    if (!team) {
      return { error: { status: 403, message: 'Forbidden' } };
    }

    const membership = await getLeagueMembership(team.league_id, userId);
    if (!membership) {
      return { error: { status: 403, message: 'Forbidden' } };
    }

    return {
      leagueId: String(team.league_id),
      membership,
      team,
    };
  }

  return { error: { status: 400, message: 'leagueId or teamId route parameter is required for this view' } };
}

async function fetchSubmission(submissionId, leagueId, db = pool) {
  const result = await db.query(
    `SELECT s.*,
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
       LEFT JOIN points pts
         ON pts.player_id = s.player_id
        AND pts.assignment_id = s.assignment_id
       LEFT JOIN users submitter ON submitter.id = s.submitted_by
       LEFT JOIN users reviewer ON reviewer.id = s.reviewed_by
      WHERE s.id = $1
        AND a.league_id = $2`,
    [submissionId, leagueId]
  );

  return result.rows[0] || null;
}

async function getLeagueAssignment(leagueId, assignmentId, db = pool) {
  const result = await db.query(
    `SELECT *
       FROM assignments
      WHERE id = $1
        AND league_id = $2`,
    [assignmentId, leagueId]
  );

  return result.rows[0] || null;
}

async function getLeaguePlayerForUser(leagueId, userId, db = pool) {
  const result = await db.query(
    `SELECT *
       FROM players
      WHERE league_id = $1
        AND user_id = $2
      LIMIT 1`,
    [leagueId, userId]
  );

  return result.rows[0] || null;
}

async function fetchSubmissionRequestsForUser(leagueId, userId, db = pool) {
  const result = await db.query(
    `SELECT a.id AS assignment_id,
            a.name AS assignment_name,
            a.component,
            a.max_score,
            a.weight,
            a.due_date,
            COALESCE(a.course_tag, p.course) AS course_code,
            s.id AS submission_id,
            s.status,
            s.raw_score,
            s.submitted_at,
            s.review_note
       FROM players p
       JOIN assignments a ON a.league_id = p.league_id
       LEFT JOIN submissions s
         ON s.assignment_id = a.id
        AND s.player_id = p.id
      WHERE p.league_id = $1
        AND p.user_id = $2
      ORDER BY
        CASE WHEN a.due_date IS NULL THEN 1 ELSE 0 END,
        a.due_date ASC,
        a.id ASC`,
    [leagueId, userId]
  );

  return result.rows;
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

async function insertSubmissionCreatedNotifications(client, submission, submitterName) {
  const adminsResult = await client.query(
    `SELECT user_id
       FROM league_memberships
      WHERE league_id = $1
        AND role = 'admin'
        AND status = 'active'`,
    [submission.league_id]
  );

  for (const admin of adminsResult.rows) {
    await client.query(
      `INSERT INTO notifications (user_id, league_id, type, recipient_role, title, body, action_url, metadata)
       VALUES ($1, $2, 'grade_submitted', 'admin', $3, $4, $5, $6::jsonb)`,
      [
        admin.user_id,
        submission.league_id,
        'Evidence Submission Received',
        `${submitterName} submitted evidence for ${submission.assignment_name}.`,
        '/admin/grade-verification',
        JSON.stringify({
          submission_id: submission.id,
          assignment_id: submission.assignment_id,
          assignment_name: submission.assignment_name,
          player_id: submission.player_id,
        }),
      ]
    );
  }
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

async function getScoringContext(client, leagueId, assignmentComponent, assignmentWeight) {
  const [rulesResult, categoriesResult] = await Promise.all([
    client.query(
      `SELECT points_per_grade
         FROM scoring_rules
        WHERE league_id = $1`,
      [leagueId]
    ),
    client.query(
      `SELECT component, weight
         FROM scoring_categories
        WHERE league_id = $1`,
      [leagueId]
    ),
  ]);

  const pointsPerGrade = rulesResult.rows[0]?.points_per_grade || {};
  const matchingCategory = categoriesResult.rows.find(
    (row) => String(row.component || '').toLowerCase() === String(assignmentComponent || '').toLowerCase()
  );

  return {
    pointsPerGrade,
    weight: Number(matchingCategory?.weight ?? assignmentWeight ?? 1),
  };
}

function roundToNearestFive(value) {
  return Math.round(Number(value || 0) / 5) * 5;
}

async function recalculatePlayerTotals(client, playerId) {
  const totalResult = await client.query(
    `SELECT COALESCE(SUM(points_earned), 0)::numeric AS total_points
       FROM points
      WHERE player_id = $1`,
    [playerId]
  );

  const totalPoints = Math.max(0, Number(totalResult.rows[0]?.total_points || 0));
  const valuation = Math.max(0, 100 + totalPoints);

  await client.query(
    `UPDATE players
        SET total_points = $1,
            valuation = $2
      WHERE id = $3`,
    [totalPoints, valuation, playerId]
  );

  return { totalPoints, valuation };
}

async function resolvePlayerTeamAtTime(client, playerId, occurredAt) {
  const timestamp =
    occurredAt instanceof Date
      ? occurredAt.toISOString()
      : occurredAt
        ? String(occurredAt)
        : new Date().toISOString();

  const result = await client.query(
    `SELECT tp.team_id
       FROM team_picks tp
      WHERE tp.player_id = $1
        AND tp.drafted_at <= $2
        AND (tp.released_at IS NULL OR tp.released_at > $2)
      ORDER BY tp.drafted_at DESC, tp.id DESC
      LIMIT 1`,
    [playerId, timestamp]
  );

  if (result.rows[0]?.team_id) {
    return Number(result.rows[0].team_id);
  }

  const fallbackResult = await client.query(
    `SELECT team_id
       FROM team_picks
      WHERE player_id = $1
        AND released_at IS NULL
      ORDER BY drafted_at DESC, id DESC
      LIMIT 1`,
    [playerId]
  );

  return fallbackResult.rows[0]?.team_id ? Number(fallbackResult.rows[0].team_id) : null;
}

async function canTeamViewSubmissionAtTime(client, teamId, submission) {
  if (Number(submission.team_id || 0) === Number(teamId || 0)) {
    return true;
  }

  if (!submission.submitted_at) {
    return false;
  }

  const result = await client.query(
    `SELECT 1
       FROM team_picks tp
      WHERE tp.team_id = $1
        AND tp.player_id = $2
        AND tp.drafted_at <= $3
        AND (tp.released_at IS NULL OR tp.released_at > $3)
      LIMIT 1`,
    [teamId, submission.player_id, submission.submitted_at]
  );

  return result.rows.length > 0;
}

async function applyApprovedSubmissionScore(client, submission) {
  const grade = deriveGrade(submission.raw_score);
  const { pointsPerGrade, weight } = await getScoringContext(
    client,
    submission.league_id,
    submission.assignment_component,
    submission.assignment_weight
  );
  const teamId = await resolvePlayerTeamAtTime(client, submission.player_id, submission.reviewed_at || new Date());

  const baseScore = Number(pointsPerGrade?.[grade] ?? 0);
  const weightedPoints = Math.max(0, roundToNearestFive(baseScore * weight));

  await client.query(
    `INSERT INTO points (team_id, player_id, assignment_id, raw_score, net_worth, points_earned, scored_at)
     VALUES ($1, $2, $3, $4, 0, $5, COALESCE($6::timestamptz, NOW()))
     ON CONFLICT (player_id, assignment_id)
     DO UPDATE SET
       team_id = EXCLUDED.team_id,
       raw_score = EXCLUDED.raw_score,
       points_earned = EXCLUDED.points_earned,
       scored_at = EXCLUDED.scored_at`,
    [teamId, submission.player_id, submission.assignment_id, submission.raw_score, weightedPoints, submission.reviewed_at || null]
  );

  const { valuation } = await recalculatePlayerTotals(client, submission.player_id);

  await client.query(
    `UPDATE points
        SET net_worth = $1
      WHERE player_id = $2
        AND assignment_id = $3`,
    [Math.max(0, valuation), submission.player_id, submission.assignment_id]
  );
}

// GET /api/v1/leagues/:leagueId/submissions/requests
router.get('/requests', verifyToken, async (req, res) => {
  try {
    if (!req.params.leagueId) {
      return res.status(400).json({ error: 'leagueId route parameter is required for this view' });
    }

    const membership = await getActiveLeagueMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });
    if (membership.role === 'admin') {
      return res.json({ requests: [] });
    }

    const player = await getLeaguePlayerForUser(req.params.leagueId, req.user.id);
    if (!player) {
      return res.json({ requests: [] });
    }

    const requests = await fetchSubmissionRequestsForUser(req.params.leagueId, req.user.id);
    res.json({
      requests: requests.map((row) => {
        const status = row.status || 'not_submitted';
        return {
          assignment_id: row.assignment_id,
          assignment_name: row.assignment_name,
          course_code: row.course_code,
          component: row.component,
          due_date: row.due_date,
          max_score: Number(row.max_score || 100),
          weight: Number(row.weight || 1),
          status,
          submission_id: row.submission_id,
          raw_score: row.raw_score,
          submitted_at: row.submitted_at,
          review_note: row.review_note,
          can_upload: status !== 'approved',
        };
      }),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/submissions
// GET /api/v1/teams/:teamId/submissions
// GET /api/v1/leagues/:leagueId/submissions
router.get('/', verifyToken, async (req, res) => {
  try {
    const scope = await resolveSubmissionScope(req.params, req.user.id);
    if (scope.error) {
      return res.status(scope.error.status).json({ error: scope.error.message });
    }

    const { status, mine } = req.query;
    const values = [scope.leagueId];
    let whereSql = '';

    if (scope.team) {
      values.push(scope.team.id);
      whereSql += ` AND (
        EXISTS (
          SELECT 1
            FROM points pt
           WHERE pt.team_id = $${values.length}
             AND pt.player_id = s.player_id
             AND pt.assignment_id = s.assignment_id
        )
        OR (
          s.status IN ('pending', 'rejected')
          AND EXISTS (
            SELECT 1
              FROM team_picks tp
             WHERE tp.team_id = $${values.length}
               AND tp.player_id = s.player_id
               AND tp.drafted_at <= s.submitted_at
               AND (tp.released_at IS NULL OR tp.released_at > s.submitted_at)
          )
        )
      )`;
    }

    if (status === 'pending') {
      values.push('pending');
      whereSql += ` AND s.status = $${values.length}`;
    } else if (status === 'reviewed') {
      whereSql += ` AND s.status IN ('approved', 'rejected')`;
    } else if (typeof status === 'string' && status) {
      values.push(status);
      whereSql += ` AND s.status = $${values.length}`;
    }

    if (mine === 'true' || mine === '1') {
      values.push(req.user.id);
      whereSql += ` AND s.submitted_by = $${values.length}`;
    }

    const result = await pool.query(
      `${SUBMISSION_LIST_SELECT}
        WHERE a.league_id = $1${whereSql}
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
  evidenceUpload.single('evidence')(req, res, async (uploadError) => {
    let uploadedEvidenceKey = req.file ? buildStoredEvidenceKey(req.file.filename) : null;
    let client = null;

    if (uploadError) {
      await removeStoredEvidenceFile(uploadedEvidenceKey);
      return res.status(400).json({
        error:
          uploadError instanceof Error
            ? uploadError.message
            : 'Could not upload evidence',
      });
    }

    try {
      if (!req.params.leagueId) {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(400).json({ error: 'leagueId route parameter is required for this action' });
      }

      const membership = await getActiveLeagueMembership(req.params.leagueId, req.user.id);
      if (!membership) {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(403).json({ error: 'Forbidden' });
      }
      if (membership.role === 'admin') {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(403).json({ error: 'League admins do not submit participant evidence' });
      }

      if (!req.file || !req.file.filename) {
        return res.status(400).json({ error: 'Evidence file is required' });
      }

      const assignmentId = parseInt(
        String(req.body?.assignmentId ?? req.body?.assignment_id ?? ''),
        10
      );
      if (Number.isNaN(assignmentId)) {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(400).json({ error: 'assignmentId is required' });
      }

      const rawScore = Number(req.body?.rawScore ?? req.body?.raw_score);
      if (!Number.isFinite(rawScore)) {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(400).json({ error: 'rawScore must be a valid number' });
      }

      const [assignment, player] = await Promise.all([
        getLeagueAssignment(req.params.leagueId, assignmentId),
        getLeaguePlayerForUser(req.params.leagueId, req.user.id),
      ]);

      if (!assignment) {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(404).json({ error: 'Assignment not found' });
      }

      if (!player) {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(404).json({ error: 'Player profile not found for this league' });
      }

      const maxScore = Number(assignment.max_score || 100);
      if (rawScore < 0 || rawScore > maxScore) {
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(400).json({ error: `Score must be between 0 and ${maxScore}` });
      }

      client = await pool.connect();
      await client.query('BEGIN');

      const existingSubmissionResult = await client.query(
        `SELECT *
           FROM submissions
          WHERE assignment_id = $1
            AND player_id = $2
          LIMIT 1`,
        [assignment.id, player.id]
      );

      const existingSubmission = existingSubmissionResult.rows[0] || null;
      if (existingSubmission?.status === 'approved') {
        await client.query('ROLLBACK');
        await removeStoredEvidenceFile(uploadedEvidenceKey);
        return res.status(409).json({
          error: 'This assignment already has an approved submission and cannot be replaced',
        });
      }

      const result = await client.query(
        `INSERT INTO submissions (
            assignment_id,
            player_id,
            submitted_by,
            evidence_url,
            raw_score,
            status,
            reviewed_by,
            review_note,
            submitted_at,
            reviewed_at
          )
         VALUES ($1, $2, $3, $4, $5, 'pending', NULL, NULL, NOW(), NULL)
         ON CONFLICT (assignment_id, player_id)
         DO UPDATE SET
           submitted_by = EXCLUDED.submitted_by,
           evidence_url = EXCLUDED.evidence_url,
           raw_score = EXCLUDED.raw_score,
           status = 'pending',
           reviewed_by = NULL,
           review_note = NULL,
           submitted_at = NOW(),
           reviewed_at = NULL
         RETURNING id`,
        [assignment.id, player.id, req.user.id, uploadedEvidenceKey, rawScore]
      );

      const updatedSubmission = await fetchSubmission(result.rows[0].id, req.params.leagueId, client);
      if (!updatedSubmission) {
        throw new Error('Submission could not be loaded after upload');
      }

      await insertSubmissionCreatedNotifications(
        client,
        updatedSubmission,
        player.display_name || req.user.display_name || 'A participant'
      );
      await insertSubmissionActivity(
        client,
        updatedSubmission.league_id,
        req.user.id,
        updatedSubmission.id,
        existingSubmission ? 'submission_resubmitted' : 'submission_submitted',
        updatedSubmission.assignment_name
      );

      await client.query('COMMIT');

      if (
        existingSubmission?.evidence_url
        && existingSubmission.evidence_url !== uploadedEvidenceKey
      ) {
        void removeStoredEvidenceFile(existingSubmission.evidence_url);
      }

      res.status(existingSubmission ? 200 : 201).json({
        submission: mapSubmissionRow(updatedSubmission),
      });
    } catch (err) {
      if (client) {
        await client.query('ROLLBACK').catch(() => {});
      }
      await removeStoredEvidenceFile(uploadedEvidenceKey);
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    } finally {
      if (client) {
        client.release();
      }
    }
  });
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

    await applyApprovedSubmissionScore(client, updatedSubmission);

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

    await client.query(
      `DELETE FROM points
        WHERE player_id = $1
          AND assignment_id = $2`,
      [updatedSubmission.player_id, updatedSubmission.assignment_id]
    );
    await recalculatePlayerTotals(client, updatedSubmission.player_id);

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

// GET /api/v1/submissions/:submissionId/evidence
router.get('/:submissionId/evidence', verifyToken, async (req, res) => {
  try {
    const scope = await resolveSubmissionScope(req.params, req.user.id);
    if (scope.error) {
      return res.status(scope.error.status).json({ error: scope.error.message });
    }

    const submission = await fetchSubmission(req.params.submissionId, scope.leagueId);
    if (!submission || !submission.evidence_url) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    if (scope.team) {
      const teamSubmissionVisible = await canTeamViewSubmissionAtTime(pool, scope.team.id, submission);
      if (!teamSubmissionVisible) {
        return res.status(404).json({ error: 'Evidence not found' });
      }
    }

    if (isExternalEvidenceUrl(submission.evidence_url)) {
      return res.redirect(submission.evidence_url);
    }

    const resolvedPath = resolveStoredEvidencePath(submission.evidence_url);
    if (!resolvedPath) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    const filename = deriveEvidenceName(submission.evidence_url) || 'evidence';
    res.setHeader('Content-Disposition', `inline; filename="${filename.replace(/"/g, '')}"`);
    return res.sendFile(resolvedPath, (error) => {
      if (!error) {
        return;
      }

      if (error.code === 'ENOENT') {
        if (!res.headersSent) {
          res.status(404).json({ error: 'Evidence not found' });
        }
        return;
      }

      console.error(error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Server error' });
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/submissions/:submissionId
router.get('/:submissionId', verifyToken, async (req, res) => {
  try {
    const scope = await resolveSubmissionScope(req.params, req.user.id);
    if (scope.error) {
      return res.status(scope.error.status).json({ error: scope.error.message });
    }

    const submission = await fetchSubmission(req.params.submissionId, scope.leagueId);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    if (scope.team) {
      const teamSubmissionVisible = await canTeamViewSubmissionAtTime(pool, scope.team.id, submission);
      if (!teamSubmissionVisible) {
        return res.status(404).json({ error: 'Submission not found' });
      }
    }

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

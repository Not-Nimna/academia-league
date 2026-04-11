const router = require('express').Router();
const pool = require('../../db');
const crypto = require('crypto');
const { normalizeAndValidateCourseList } = require('../../lib/course-catalog');
const { verifyToken, requireSelectedMode } = require('../../middleware/auth');

let membershipTeamColumnsAvailablePromise = null;

async function membershipTeamColumnsAvailable() {
  if (!membershipTeamColumnsAvailablePromise) {
    membershipTeamColumnsAvailablePromise = pool
      .query(
        `SELECT column_name
           FROM information_schema.columns
          WHERE table_name = 'league_memberships'
            AND column_name IN ('team_id', 'team_role')`
      )
      .then((result) => {
        const columns = new Set(result.rows.map((row) => row.column_name));
        return columns.has('team_id') && columns.has('team_role');
      })
      .catch(() => false);
  }

  return membershipTeamColumnsAvailablePromise;
}

function formatInvalidCourseMessage(invalidCourses) {
  if (invalidCourses.length === 0) {
    return 'Courses must be selected from the University of Calgary catalog';
  }

  const preview = invalidCourses.slice(0, 3).join(', ');
  return `Courses must be selected from the University of Calgary catalog. Invalid: ${preview}`;
}

function parseLeagueCourses(rawCourses) {
  if (rawCourses === undefined) {
    return {
      courses: undefined,
      invalidCourses: [],
    };
  }

  if (rawCourses === null) {
    return {
      courses: null,
      invalidCourses: [],
    };
  }

  const { courses, invalidCourses } = normalizeAndValidateCourseList(rawCourses);
  return {
    courses,
    invalidCourses,
  };
}

async function syncLeagueBudgetToTeams(client, leagueId, budgetLimit) {
  await client.query(
    `UPDATE teams t
        SET budget_remaining = GREATEST($2::numeric - COALESCE(spent.total_spent, 0), 0)
       FROM (
         SELECT t2.id AS team_id,
                COALESCE(SUM(tp.cost_at_draft), 0)::numeric AS total_spent
           FROM teams t2
           LEFT JOIN team_picks tp ON tp.team_id = t2.id
          WHERE t2.league_id = $1
          GROUP BY t2.id
       ) spent
      WHERE t.id = spent.team_id
        AND t.league_id = $1`,
    [leagueId, budgetLimit]
  );
}

async function getMembership(leagueId, userId) {
  const r = await pool.query(
    'SELECT * FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );
  return r.rows[0] || null;
}

async function createMembershipForUser(client, leagueId, userId) {
  const existing = await client.query(
    'SELECT id, role, status, player_id FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );

  const league = await client.query('SELECT * FROM leagues WHERE id = $1', [leagueId]);
  const l = league.rows[0];
  const course = l.courses && l.courses.length > 0 ? l.courses[0] : null;
  const userResult = await client.query(
    `SELECT COALESCE(display_name, username, email) AS display_name
       FROM users
      WHERE id = $1`,
    [userId]
  );
  const displayName = userResult.rows[0]?.display_name || null;

  let playerId = null;

  if (existing.rows.length === 0) {
    const playerResult = await client.query(
      `INSERT INTO players (league_id, user_id, display_name, course)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [leagueId, userId, displayName, course]
    );
    playerId = playerResult.rows[0].id;

    await client.query(
      `INSERT INTO league_memberships (league_id, user_id, role, status, player_id)
       VALUES ($1, $2, 'member', 'active', $3)`,
      [leagueId, userId, playerId]
    );
  } else {
    if (existing.rows[0].player_id) {
      playerId = existing.rows[0].player_id;
    } else {
      const playerResult = await client.query(
        `INSERT INTO players (league_id, user_id, display_name, course)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [leagueId, userId, displayName, course]
      );
      playerId = playerResult.rows[0].id;
    }

    await client.query(
      `UPDATE league_memberships
          SET status = 'active',
              player_id = COALESCE(player_id, $3)
        WHERE league_id = $1 AND user_id = $2`,
      [leagueId, userId, playerId]
    );
  }

  return playerId;
}

async function logLeagueActivity(client, leagueId, actorId, action, entityType, entityId, metadata = {}) {
  await client.query(
    `INSERT INTO activity_feed (league_id, actor_id, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [leagueId, actorId || null, action, entityType || null, entityId || null, JSON.stringify(metadata)]
  );
}

async function acceptInvite(client, invite, userId) {
  await createMembershipForUser(client, invite.league_id, userId);

  await client.query(
    `UPDATE invitations SET status = 'accepted' WHERE id = $1`,
    [invite.id]
  );
}

// GET /api/v1/leagues/invitations
router.get('/invitations', verifyToken, async (req, res) => {
  try {
    const userRow = await pool.query('SELECT email FROM users WHERE id = $1', [req.user.id]);
    const email = userRow.rows[0]?.email;

    const result = await pool.query(
      `SELECT i.*, l.name as league_name, l.description as league_description,
              u.display_name as invited_by_name,
              (SELECT COUNT(*) FROM league_memberships WHERE league_id = l.id) as member_count
       FROM invitations i
       JOIN leagues l ON l.id = i.league_id
       JOIN users u ON u.id = i.invited_by
       WHERE (i.invited_user_id = $1 OR i.email = $2)
         AND i.status = 'pending'
         AND (i.expires_at IS NULL OR i.expires_at > NOW())
       ORDER BY i.created_at DESC`,
      [req.user.id, email]
    );
    res.json({ invitations: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/invitations/accept-all  -- before /:inviteId
router.post('/invitations/accept-all', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const userRow = await pool.query('SELECT email FROM users WHERE id = $1', [req.user.id]);
    const email = userRow.rows[0]?.email;

    const pending = await client.query(
      `SELECT * FROM invitations
       WHERE (invited_user_id = $1 OR email = $2)
         AND status = 'pending'
         AND (expires_at IS NULL OR expires_at > NOW())`,
      [req.user.id, email]
    );

    await client.query('BEGIN');
    for (const invite of pending.rows) {
      await acceptInvite(client, invite, req.user.id);
    }
    await client.query('COMMIT');

    res.json({ accepted: pending.rows.length });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/invitations/decline-all  -- before /:inviteId
router.post('/invitations/decline-all', verifyToken, async (req, res) => {
  try {
    const userRow = await pool.query('SELECT email FROM users WHERE id = $1', [req.user.id]);
    const email = userRow.rows[0]?.email;

    const result = await pool.query(
      `UPDATE invitations SET status = 'rejected'
       WHERE (invited_user_id = $1 OR email = $2) AND status = 'pending'`,
      [req.user.id, email]
    );
    res.json({ declined: result.rowCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/invitations/:inviteId/accept
router.post('/invitations/:inviteId/accept', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const userRow = await pool.query('SELECT email FROM users WHERE id = $1', [req.user.id]);
    const email = userRow.rows[0]?.email;

    const inviteResult = await client.query(
      `SELECT * FROM invitations WHERE id = $1`,
      [req.params.inviteId]
    );
    if (inviteResult.rows.length === 0) return res.status(404).json({ error: 'Invitation not found' });

    const invite = inviteResult.rows[0];
    const isRecipient = invite.invited_user_id === req.user.id || invite.email === email;
    if (!isRecipient) return res.status(403).json({ error: 'Forbidden' });
    if (invite.status !== 'pending') return res.status(409).json({ error: 'Invitation already resolved' });
    if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
      return res.status(410).json({ error: 'Invitation expired' });
    }

    await client.query('BEGIN');
    await acceptInvite(client, invite, req.user.id);
    await client.query('COMMIT');

    res.json({ message: 'Invitation accepted' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/invitations/:inviteId/decline
router.post('/invitations/:inviteId/decline', verifyToken, async (req, res) => {
  try {
    const userRow = await pool.query('SELECT email FROM users WHERE id = $1', [req.user.id]);
    const email = userRow.rows[0]?.email;

    const inviteResult = await pool.query('SELECT * FROM invitations WHERE id = $1', [req.params.inviteId]);
    if (inviteResult.rows.length === 0) return res.status(404).json({ error: 'Invitation not found' });

    const invite = inviteResult.rows[0];
    const isRecipient = invite.invited_user_id === req.user.id || invite.email === email;
    if (!isRecipient) return res.status(403).json({ error: 'Forbidden' });
    if (invite.status !== 'pending') return res.status(409).json({ error: 'Invitation already resolved' });

    await pool.query(`UPDATE invitations SET status = 'rejected' WHERE id = $1`, [invite.id]);
    res.json({ message: 'Invitation declined' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/join-requests
router.post('/:leagueId/join-requests', verifyToken, async (req, res) => {
  const { note } = req.body;
  const client = await pool.connect();

  try {
    const leagueResult = await client.query('SELECT * FROM leagues WHERE id = $1', [req.params.leagueId]);
    if (leagueResult.rows.length === 0) return res.status(404).json({ error: 'League not found' });
    const league = leagueResult.rows[0];

    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (membership) return res.status(409).json({ error: 'You are already part of this league' });
    if (String(league.admin_id) === String(req.user.id)) {
      return res.status(409).json({ error: 'You cannot join a league you own' });
    }

    const userCoursesResult = await client.query(
      `SELECT course_name
         FROM user_courses
        WHERE user_id = $1`,
      [req.user.id]
    );
    const userCourses = new Set(userCoursesResult.rows.map((row) => String(row.course_name)));
    const leagueCourses = Array.isArray(league.courses)
      ? league.courses.map((course) => String(course))
      : [];

    if (
      leagueCourses.length > 0
      && !leagueCourses.some((course) => userCourses.has(course))
    ) {
      return res.status(400).json({
        error: 'You must be enrolled in at least one course for this league before joining',
      });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO league_join_requests (league_id, requester_id, status, note)
       VALUES ($1, $2, 'pending', $3)
       ON CONFLICT (league_id, requester_id)
       DO UPDATE SET status = 'pending', note = EXCLUDED.note, reviewed_by = NULL, reviewed_at = NULL, created_at = NOW()
       RETURNING *`,
      [req.params.leagueId, req.user.id, note || null]
    );
    const userResult = await client.query('SELECT display_name FROM users WHERE id = $1', [req.user.id]);
    const requesterName = userResult.rows[0]?.display_name || 'A participant';

    if (league.admin_id) {
      await client.query(
        `INSERT INTO notifications (user_id, league_id, type, recipient_role, title, body, action_url, metadata)
         VALUES ($1, $2, 'league_join_request', 'admin', $3, $4, $5, $6::jsonb)`,
        [
          league.admin_id,
          req.params.leagueId,
          'Join Request Pending',
          `${requesterName} requested to join ${league.name}.`,
          '/admin',
          JSON.stringify({ request_id: result.rows[0].id, requester_id: req.user.id }),
        ]
      );
    }

    await logLeagueActivity(
      client,
      req.params.leagueId,
      req.user.id,
      'join_request_submitted',
      'league_join_request',
      result.rows[0].id,
      { requester_name: requesterName, note: note || null }
    );

    await client.query('COMMIT');

    res.status(201).json({ join_request: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/v1/leagues/:leagueId/join-requests
router.get('/:leagueId/join-requests', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership || membership.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT jr.*,
              u.display_name AS requester_name,
              u.email AS requester_email
         FROM league_join_requests jr
         JOIN users u ON u.id = jr.requester_id
        WHERE jr.league_id = $1
        ORDER BY jr.created_at DESC`,
      [req.params.leagueId]
    );

    res.json({ join_requests: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/join-requests/:requestId/approve
router.post('/:leagueId/join-requests/:requestId/approve', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership || membership.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    await client.query('BEGIN');

    const requestResult = await client.query(
      `SELECT * FROM league_join_requests
        WHERE id = $1 AND league_id = $2
        FOR UPDATE`,
      [req.params.requestId, req.params.leagueId]
    );
    if (requestResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Join request not found' });
    }

    const request = requestResult.rows[0];
    if (request.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Join request already resolved' });
    }

    await createMembershipForUser(client, req.params.leagueId, request.requester_id);

    const updatedRequest = await client.query(
      `UPDATE league_join_requests
          SET status = 'approved',
              reviewed_by = $1,
              reviewed_at = NOW()
        WHERE id = $2
        RETURNING *`,
      [req.user.id, request.id]
    );

    const leagueResult = await client.query('SELECT name FROM leagues WHERE id = $1', [req.params.leagueId]);
    const leagueName = leagueResult.rows[0]?.name || 'the league';

    await client.query(
      `INSERT INTO notifications (user_id, league_id, type, recipient_role, title, body, action_url, metadata)
       VALUES ($1, $2, 'league_invite', 'participant', $3, $4, $5, $6::jsonb)`,
      [
        request.requester_id,
        req.params.leagueId,
        'Join Request Approved',
        `Your request to join ${leagueName} was approved.`,
        '/leagues',
        JSON.stringify({ request_id: request.id }),
      ]
    );

    await logLeagueActivity(
      client,
      req.params.leagueId,
      req.user.id,
      'join_request_approved',
      'league_join_request',
      request.id,
      { requester_id: request.requester_id, requester_name: request.requester_name || null }
    );

    await client.query('COMMIT');
    res.json({ join_request: updatedRequest.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/:leagueId/join-requests/:requestId/reject
router.post('/:leagueId/join-requests/:requestId/reject', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership || membership.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    await client.query('BEGIN');

    const requestResult = await client.query(
      `UPDATE league_join_requests
          SET status = 'rejected',
              reviewed_by = $1,
              reviewed_at = NOW()
        WHERE id = $2 AND league_id = $3 AND status = 'pending'
        RETURNING *`,
      [req.user.id, req.params.requestId, req.params.leagueId]
    );
    if (requestResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Pending join request not found' });
    }

    const request = requestResult.rows[0];
    const leagueResult = await client.query('SELECT name FROM leagues WHERE id = $1', [req.params.leagueId]);
    const leagueName = leagueResult.rows[0]?.name || 'the league';

    await client.query(
      `INSERT INTO notifications (user_id, league_id, type, recipient_role, title, body, action_url, metadata)
       VALUES ($1, $2, 'league_invite', 'participant', $3, $4, $5, $6::jsonb)`,
      [
        request.requester_id,
        req.params.leagueId,
        'Join Request Declined',
        `Your request to join ${leagueName} was declined.`,
        '/leagues',
        JSON.stringify({ request_id: request.id }),
      ]
    );

    await logLeagueActivity(
      client,
      req.params.leagueId,
      req.user.id,
      'join_request_rejected',
      'league_join_request',
      request.id,
      { requester_id: request.requester_id }
    );

    await client.query('COMMIT');

    res.json({ join_request: request });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/v1/leagues
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.*, lm.role as my_role,
              COALESCE(lm.status, jr.status) as my_status,
              (SELECT COUNT(*) FROM league_memberships WHERE league_id = l.id) as member_count,
              (SELECT COUNT(*) FROM teams WHERE league_id = l.id) as team_count
       FROM leagues l
       LEFT JOIN league_memberships lm ON lm.league_id = l.id AND lm.user_id = $1
       LEFT JOIN LATERAL (
         SELECT status
           FROM league_join_requests
          WHERE league_id = l.id
            AND requester_id = $1
          ORDER BY created_at DESC
          LIMIT 1
       ) jr ON TRUE
       ORDER BY l.created_at DESC`,
      [req.user.id]
    );
    res.json({ leagues: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues
router.post('/', verifyToken, requireSelectedMode('admin'), async (req, res) => {
  const {
    name,
    description,
    max_teams,
    max_roster_size,
    budget_limit,
    start_date,
    end_date,
    courses: rawCourses,
    visibility,
    scoring_model,
  } = req.body;
  const { courses, invalidCourses } = parseLeagueCourses(rawCourses);
  if (!name) return res.status(400).json({ error: 'Name is required' });
  if (!Array.isArray(courses) || courses.length === 0) {
    return res.status(400).json({ error: 'At least one course is required' });
  }
  if (invalidCourses.length > 0) {
    return res.status(400).json({ error: formatInvalidCourseMessage(invalidCourses) });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const invite_code = crypto.randomBytes(6).toString('hex').toUpperCase();

    const leagueResult = await client.query(
      `INSERT INTO leagues (name, admin_id, description, max_teams, max_roster_size, budget_limit, start_date, end_date, courses, visibility, invite_code, scoring_model)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        name, req.user.id, description || null,
        max_teams || 20, max_roster_size || 5, budget_limit || 1000.00,
        start_date || null, end_date || null,
        courses || null, visibility || 'private',
        invite_code, scoring_model || 'weighted_average'
      ]
    );
    const league = leagueResult.rows[0];

    await client.query(
      `INSERT INTO league_memberships (league_id, user_id, role, status) VALUES ($1, $2, 'admin', 'active')`,
      [league.id, req.user.id]
    );

    await client.query(
      `INSERT INTO scoring_rules (league_id, points_per_grade) VALUES ($1, $2)`,
      [league.id, JSON.stringify({ 'A+': 10, A: 10, 'A-': 5, 'B+': 5, B: 0, 'B-': -5, 'C+': -5, C: -10, 'C-': -10, D: -15, F: -20 })]
    );

    await client.query(
      `INSERT INTO scoring_categories (league_id, name, component, weight)
       VALUES ($1, $2, $3, $4)`,
      [league.id, 'League Grade Multiplier', 'league_multiplier', 1]
    );

    await client.query('COMMIT');
    res.status(201).json({ league });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/v1/leagues/:leagueId/config  -- before /:leagueId plain GET
router.get('/:leagueId/config', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Not a member of this league' });

    const result = await pool.query(
      `SELECT max_teams, max_roster_size, budget_limit, scoring_model, courses, invite_code, start_date, end_date, visibility
       FROM leagues WHERE id = $1`,
      [req.params.leagueId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    res.json({ config: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId/config
router.patch('/:leagueId/config', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership || membership.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    const { max_teams, max_roster_size, budget_limit, scoring_model, courses: rawCourses, visibility, start_date, end_date } = req.body;
    const { courses, invalidCourses } = parseLeagueCourses(rawCourses);
    if (invalidCourses.length > 0) {
      return res.status(400).json({ error: formatInvalidCourseMessage(invalidCourses) });
    }

    const result = await pool.query(
      `UPDATE leagues SET
         max_teams    = COALESCE($1, max_teams),
         max_roster_size = COALESCE($2, max_roster_size),
         budget_limit = COALESCE($3, budget_limit),
         scoring_model = COALESCE($4, scoring_model),
         courses      = COALESCE($5, courses),
         visibility   = COALESCE($6, visibility),
         start_date   = COALESCE($7, start_date),
         end_date     = COALESCE($8, end_date)
       WHERE id = $9 RETURNING *`,
      [max_teams, max_roster_size, budget_limit, scoring_model, courses, visibility, start_date, end_date, req.params.leagueId]
    );

    const updatedBudgetLimit = Number(result.rows[0]?.budget_limit ?? budget_limit ?? 0);
    await syncLeagueBudgetToTeams(pool, req.params.leagueId, updatedBudgetLimit);
    res.json({ league: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId
router.get('/:leagueId', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Not a member of this league' });

    const result = await pool.query(
      `SELECT l.*,
              (SELECT COUNT(*) FROM league_memberships WHERE league_id = l.id) as member_count,
              (SELECT COUNT(*) FROM teams WHERE league_id = l.id) as team_count
       FROM leagues l WHERE l.id = $1`,
      [req.params.leagueId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    res.json({ league: result.rows[0], my_role: membership.role, my_status: membership.status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId
router.patch('/:leagueId', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership || membership.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    const {
      name,
      description,
      max_teams,
      max_roster_size,
      budget_limit,
      start_date,
      end_date,
      courses: rawCourses,
      visibility,
      scoring_model,
    } = req.body;
    const { courses, invalidCourses } = parseLeagueCourses(rawCourses);
    if (invalidCourses.length > 0) {
      return res.status(400).json({ error: formatInvalidCourseMessage(invalidCourses) });
    }

    const result = await pool.query(
      `UPDATE leagues SET
         name          = COALESCE($1, name),
         description   = COALESCE($2, description),
         max_teams     = COALESCE($3, max_teams),
         max_roster_size = COALESCE($4, max_roster_size),
         budget_limit  = COALESCE($5, budget_limit),
         start_date    = COALESCE($6, start_date),
         end_date      = COALESCE($7, end_date),
         courses       = COALESCE($8, courses),
         visibility    = COALESCE($9, visibility),
         scoring_model = COALESCE($10, scoring_model)
       WHERE id = $11 RETURNING *`,
      [name, description, max_teams, max_roster_size, budget_limit, start_date, end_date, courses, visibility, scoring_model, req.params.leagueId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    await syncLeagueBudgetToTeams(pool, req.params.leagueId, Number(result.rows[0].budget_limit || budget_limit || 0));

    res.json({ league: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/v1/leagues/:leagueId
router.delete('/:leagueId', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership || membership.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    await pool.query('DELETE FROM leagues WHERE id = $1', [req.params.leagueId]);
    res.json({ message: 'League deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

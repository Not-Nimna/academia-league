const router = require('express').Router({ mergeParams: true });
const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

function parseTeamIdParam(req, res) {
  const teamId = Number(req.params.teamId);

  if (!Number.isInteger(teamId) || teamId <= 0) {
    res.status(400).json({ error: 'teamId must be a positive integer' });
    return null;
  }

  return teamId;
}

async function assertTeamAccess(teamId, userId) {
  const result = await pool.query(
    `SELECT t.*, l.id AS league_id
       FROM teams t
       JOIN leagues l ON l.id = t.league_id
       JOIN league_memberships lm ON lm.league_id = l.id
      WHERE t.id = $1
        AND lm.user_id = $2
        AND lm.status = 'active'`,
    [teamId, userId]
  );

  return result.rows[0] || null;
}

async function assertTeamManageAccess(teamId, userId) {
  const result = await pool.query(
    `SELECT t.*, l.id AS league_id, l.max_roster_size
       FROM teams t
       JOIN leagues l ON l.id = t.league_id
       JOIN league_memberships lm ON lm.league_id = l.id
      WHERE t.id = $1
        AND lm.user_id = $2
        AND lm.status = 'active'
        AND (t.owner_id = $2 OR lm.role = 'admin')`,
    [teamId, userId]
  );

  return result.rows[0] || null;
}

async function isDraftOpenForLeague(leagueId) {
  const result = await pool.query(
    `SELECT status
       FROM draft_sessions
      WHERE league_id = $1`,
    [leagueId]
  );

  return result.rows[0]?.status === 'active';
}

async function getOrCreatePlayerRecord(client, leagueId, userId) {
  const existing = await client.query(
    `SELECT id
       FROM players
      WHERE league_id = $1 AND user_id = $2`,
    [leagueId, userId]
  );

  if (existing.rows[0]) {
    return existing.rows[0];
  }

  const userResult = await client.query(
    `SELECT display_name,
            major
       FROM users
      WHERE id = $1`,
    [userId]
  );
  const user = userResult.rows[0];

  const courseResult = await client.query(
    `SELECT course_name
       FROM user_courses
      WHERE user_id = $1
      ORDER BY created_at ASC, id ASC
      LIMIT 1`,
    [userId]
  );

  const playerResult = await client.query(
    `INSERT INTO players (league_id, user_id, display_name, course)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [leagueId, userId, user?.display_name || null, courseResult.rows[0]?.course_name || null]
  );

  return playerResult.rows[0];
}

async function getPlayerAddCost(client, playerId) {
  const result = await client.query(
    `SELECT COALESCE(MAX(pt.net_worth), p.valuation, 100)::numeric AS add_cost
       FROM players p
       LEFT JOIN points pt ON pt.player_id = p.id
      WHERE p.id = $1
      GROUP BY p.id, p.valuation`,
    [playerId]
  );

  return Number(result.rows[0]?.add_cost || 0);
}

async function getPlayerTeamAtTime(client, playerId, occurredAt) {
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

function mapRosterRow(row) {
  const totalPoints = Number(row.total_points || 0);
  const latestWorth = row.latest_worth !== null && row.latest_worth !== undefined
    ? Number(row.latest_worth)
    : Number(row.valuation || 0);

  return {
    id: String(row.player_id),
    userId: String(row.user_id),
    teamId: String(row.team_id),
    leagueId: String(row.league_id),
    status: 'active',
    courseLoad: Number(row.course_load || 0),
    worth: latestWorth,
    points: totalPoints,
    lastUpdate: row.last_update ? String(row.last_update).slice(0, 10) : null,
    gradeStatus: row.pending_submission_count > 0 ? 'pending' : totalPoints > 0 ? 'approved' : 'pending',
    user: {
      id: String(row.user_id),
      username: row.username,
      email: row.email,
      displayName: row.display_name,
      major: row.major,
      university: row.university,
      year: row.year,
      role: row.role === 'league_admin' ? 'admin' : 'participant',
    },
  };
}

// GET /api/v1/teams/:teamId/roster
router.get('/', verifyToken, async (req, res) => {
  try {
    const teamId = parseTeamIdParam(req, res);
    if (!teamId) return;

    const team = await assertTeamAccess(teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT p.id AS player_id,
              p.user_id,
              $1::integer AS team_id,
              p.league_id,
              u.username,
              u.email,
              u.display_name,
              u.major,
              u.university,
              u.year,
              u.role,
              p.valuation,
              p.total_points,
              COALESCE(latest_points.latest_worth, p.valuation)::numeric AS latest_worth,
              COALESCE(course_stats.course_load, 0) AS course_load,
              COALESCE(pending_submissions.pending_submission_count, 0) AS pending_submission_count,
              latest_points.last_update
         FROM team_picks tp
         JOIN players p ON p.id = tp.player_id
         JOIN users u ON u.id = p.user_id
         LEFT JOIN LATERAL (
           SELECT pt.net_worth::numeric AS latest_worth,
                  pt.scored_at AS last_update
             FROM points pt
            WHERE pt.player_id = p.id
            ORDER BY pt.scored_at DESC, pt.id DESC
            LIMIT 1
         ) latest_points ON TRUE
         LEFT JOIN LATERAL (
           SELECT COUNT(DISTINCT pt.assignment_id) AS course_load
             FROM points pt
            WHERE pt.player_id = p.id
         ) course_stats ON TRUE
         LEFT JOIN LATERAL (
           SELECT COUNT(*) AS pending_submission_count
             FROM submissions s
            WHERE s.player_id = p.id
              AND s.status = 'pending'
         ) pending_submissions ON TRUE
        WHERE tp.team_id = $1
          AND tp.released_at IS NULL
        ORDER BY p.total_points DESC, u.display_name ASC`,
      [teamId]
    );

    res.json({ roster: result.rows.map(mapRosterRow) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.get('/search', verifyToken, async (req, res) => {
  try {
    const teamId = parseTeamIdParam(req, res);
    if (!teamId) return;

    const team = await assertTeamManageAccess(teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT u.id,
              COALESCE(u.display_name, u.username) AS name,
              u.major,
              COALESCE(MAX(pt.net_worth), p.valuation, 100)::numeric AS worth
         FROM users u
         JOIN user_courses uc
           ON uc.user_id = u.id
         JOIN leagues l
           ON l.id = $1
         JOIN league_memberships lm
           ON lm.league_id = l.id
          AND lm.user_id = u.id
          AND lm.status = 'active'
         LEFT JOIN players p
           ON p.user_id = u.id
          AND p.league_id = $1
         LEFT JOIN points pt ON pt.player_id = p.id
         LEFT JOIN team_picks existing_pick
           ON existing_pick.player_id = p.id
          AND existing_pick.released_at IS NULL
        WHERE (
            l.courses IS NULL
            OR array_length(l.courses, 1) IS NULL
            OR uc.course_name = ANY(l.courses)
          )
          AND COALESCE(lm.role, 'member') <> 'admin'
          AND existing_pick.id IS NULL
        GROUP BY u.id, p.id
      ORDER BY worth DESC, name ASC`,
      [team.league_id]
    );

    res.json({
      candidates: result.rows.map((row) => ({
        ...row,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/add-player', verifyToken, async (req, res) => {
  const userId = req.body?.userId;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const teamId = parseTeamIdParam(req, res);
  if (!teamId) return;

  const client = await pool.connect();

  try {
    const team = await assertTeamManageAccess(teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const draftIsOpen = await isDraftOpenForLeague(team.league_id);
    if (!draftIsOpen) {
      return res.status(403).json({ error: 'Roster changes are disabled while the draft is closed' });
    }

    await client.query('BEGIN');

    const userResult = await client.query(
      `SELECT id, display_name, username
         FROM users
        WHERE id = $1`,
      [userId]
    );
    if (userResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'User not found' });
    }

    const membershipResult = await client.query(
      `SELECT role
         FROM league_memberships
        WHERE league_id = $1 AND user_id = $2`,
      [team.league_id, userId]
    );
    if (membershipResult.rows[0]?.role === 'admin') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'League admins cannot be added to a team roster' });
    }

    const player = await getOrCreatePlayerRecord(client, team.league_id, userId);

    const existingPick = await client.query(
      `SELECT tp.id
         FROM team_picks tp
         JOIN teams t ON t.id = tp.team_id
        WHERE tp.player_id = $1
          AND tp.released_at IS NULL
          AND t.league_id = $2`,
      [player.id, team.league_id]
    );
    if (existingPick.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'This profile is already assigned to a team in the league' });
    }

    const rosterCountResult = await client.query(
      `SELECT COUNT(*)::integer AS roster_count
         FROM team_picks
        WHERE team_id = $1
          AND released_at IS NULL`,
      [teamId]
    );
    const rosterCount = Number(rosterCountResult.rows[0]?.roster_count || 0);
    const rosterLimit = Number(team.max_roster_size || 5);
    const addCost = await getPlayerAddCost(client, player.id);

    const budgetResult = await client.query(
      `SELECT budget_remaining
         FROM teams
        WHERE id = $1
        FOR UPDATE`,
      [teamId]
    );
    const budgetRemaining = Number(budgetResult.rows[0]?.budget_remaining || 0);

    if (rosterLimit > 0 && rosterCount >= rosterLimit) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: `Roster is full (${rosterCount}/${rosterLimit})` });
    }

    if (budgetRemaining < addCost) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: `Insufficient budget remaining (${budgetRemaining.toFixed(2)} available, ${addCost.toFixed(2)} required)`,
      });
    }

    await client.query(
      `INSERT INTO team_picks (team_id, player_id, cost_at_draft)
       VALUES ($1, $2, $3)`,
      [teamId, player.id, addCost]
    );

    await client.query(
      `UPDATE teams
          SET budget_remaining = budget_remaining - $2
        WHERE id = $1`,
      [teamId, addCost]
    );

    await client.query('COMMIT');

    res.status(201).json({ message: 'Player added to team' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

router.get('/:rosterEntryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.patch('/:rosterEntryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.delete('/:rosterEntryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.post('/:rosterEntryId/watchlist', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.delete('/:rosterEntryId/watchlist', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.post('/:rosterEntryId/nudge', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.delete('/:rosterEntryId/remove', verifyToken, async (req, res) => {
  const teamId = parseTeamIdParam(req, res);
  if (!teamId) return;

  const client = await pool.connect();

  try {
    const team = await assertTeamManageAccess(teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const draftIsOpen = await isDraftOpenForLeague(team.league_id);
    if (!draftIsOpen) {
      return res.status(403).json({ error: 'Roster changes are disabled while the draft is closed' });
    }

    await client.query('BEGIN');

    const pickResult = await client.query(
      `SELECT tp.id, tp.player_id, tp.cost_at_draft, p.user_id
         FROM team_picks tp
         JOIN players p ON p.id = tp.player_id
        WHERE tp.team_id = $1
          AND tp.player_id = $2
          AND tp.released_at IS NULL`,
      [teamId, req.params.rosterEntryId]
    );
    if (pickResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Roster entry not found' });
    }

    const pick = pickResult.rows[0];

    await client.query(
      `UPDATE team_picks
          SET released_at = NOW()
        WHERE id = $1`,
      [pick.id]
    );

    await client.query(
      `UPDATE teams
          SET budget_remaining = budget_remaining + $2
        WHERE id = $1`,
      [teamId, Number(pick.cost_at_draft || 0)]
    );

    await client.query('COMMIT');
    res.json({ message: 'Player removed from team' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

module.exports = router;

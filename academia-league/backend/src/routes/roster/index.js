const router = require('express').Router({ mergeParams: true });
const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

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
    `SELECT t.*, l.id AS league_id
       FROM teams t
       JOIN leagues l ON l.id = t.league_id
       JOIN league_memberships lm ON lm.league_id = l.id
      WHERE t.id = $1
        AND lm.user_id = $2
        AND lm.status = 'active'
        AND t.owner_id = $2`,
    [teamId, userId]
  );

  return result.rows[0] || null;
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
    status: Number(row.pick_count || 0) > 0 ? 'active' : 'inactive',
    courseLoad: Number(row.course_load || 0),
    worth: latestWorth,
    points: totalPoints,
    lastUpdate: row.last_update ? String(row.last_update).slice(0, 10) : null,
    gradeStatus: row.pending_submission_count > 0 ? 'pending' : totalPoints > 0 ? 'approved' : 'inactive',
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
    const team = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT p.id AS player_id,
              p.user_id,
              tp.team_id,
              p.league_id,
              u.username,
              u.email,
              u.display_name,
              u.major,
              u.university,
              u.year,
              u.role,
              p.valuation,
              COALESCE(SUM(pt.points_earned), 0)::numeric AS total_points,
              COALESCE(MAX(pt.net_worth), p.valuation)::numeric AS latest_worth,
              COUNT(DISTINCT a.id) AS course_load,
              COUNT(DISTINCT tp.id) AS pick_count,
              COUNT(DISTINCT CASE WHEN s.status = 'pending' THEN s.id END) AS pending_submission_count,
              MAX(pt.scored_at) AS last_update
         FROM team_picks tp
         JOIN players p ON p.id = tp.player_id
         JOIN users u ON u.id = p.user_id
         LEFT JOIN points pt ON pt.player_id = p.id
         LEFT JOIN assignments a ON a.id = pt.assignment_id
         LEFT JOIN submissions s ON s.player_id = p.id
        WHERE tp.team_id = $1
        GROUP BY p.id, u.id
        ORDER BY total_points DESC, u.display_name ASC`,
      [req.params.teamId]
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
    const team = await assertTeamManageAccess(req.params.teamId, req.user.id);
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
         LEFT JOIN players p
           ON p.user_id = u.id
          AND p.league_id = $1
         LEFT JOIN points pt ON pt.player_id = p.id
         LEFT JOIN team_picks existing_pick ON existing_pick.player_id = p.id
         LEFT JOIN league_memberships lm
           ON lm.league_id = $1
          AND lm.user_id = u.id
        WHERE u.id <> $2
          AND (
            l.courses IS NULL
            OR array_length(l.courses, 1) IS NULL
            OR uc.course_name = ANY(l.courses)
          )
          AND COALESCE(lm.role, 'member') <> 'admin'
          AND existing_pick.id IS NULL
        GROUP BY u.id, p.id
        ORDER BY worth DESC, name ASC`,
      [team.league_id, team.owner_id]
    );

    res.json({
      candidates: result.rows.map((row) => ({
        ...row,
        gpa: 3.5,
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

  const client = await pool.connect();

  try {
    const team = await assertTeamManageAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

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
          AND t.league_id = $2`,
      [player.id, team.league_id]
    );
    if (existingPick.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'This profile is already assigned to a team in the league' });
    }

    await client.query(
      `INSERT INTO team_picks (team_id, player_id, cost_at_draft)
       VALUES ($1, $2, 0)`,
      [req.params.teamId, player.id]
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
  const client = await pool.connect();

  try {
    const team = await assertTeamManageAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    await client.query('BEGIN');

    const pickResult = await client.query(
      `SELECT tp.id, tp.player_id, p.user_id
         FROM team_picks tp
         JOIN players p ON p.id = tp.player_id
        WHERE tp.team_id = $1
          AND tp.player_id = $2`,
      [req.params.teamId, req.params.rosterEntryId]
    );
    if (pickResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Roster entry not found' });
    }

    const pick = pickResult.rows[0];

    await client.query(
      `DELETE FROM team_picks
        WHERE id = $1`,
      [pick.id]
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

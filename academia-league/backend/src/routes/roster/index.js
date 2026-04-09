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
    const team = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT p.id,
              p.user_id,
              COALESCE(p.display_name, u.display_name, u.username) AS name,
              u.major,
              3.5::numeric AS gpa,
              COALESCE(MAX(pt.net_worth), p.valuation)::numeric AS worth
         FROM players p
         JOIN users u ON u.id = p.user_id
         LEFT JOIN points pt ON pt.player_id = p.id
         LEFT JOIN team_picks existing_pick ON existing_pick.player_id = p.id
        WHERE p.league_id = $1
          AND existing_pick.id IS NULL
        GROUP BY p.id, u.id
        ORDER BY worth DESC, name ASC`,
      [team.league_id]
    );

    res.json({ candidates: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/add-player', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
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

router.delete('/:rosterEntryId/remove', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

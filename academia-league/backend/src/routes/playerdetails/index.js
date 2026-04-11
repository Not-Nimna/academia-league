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

async function fetchPlayer(teamId, playerId) {
  const result = await pool.query(
    `SELECT p.id AS player_id,
            p.user_id,
            p.league_id,
            p.course,
            p.valuation,
            p.total_points,
            u.username,
            u.email,
            u.display_name,
            u.major,
            u.university,
            u.year,
            u.role,
            COALESCE(MAX(pt.net_worth), p.valuation)::numeric AS latest_worth,
            COUNT(DISTINCT CASE WHEN s.status = 'pending' THEN s.id END) AS pending_items
       FROM players p
       JOIN team_picks tp ON tp.player_id = p.id
       JOIN users u ON u.id = p.user_id
       LEFT JOIN points pt ON pt.player_id = p.id
       LEFT JOIN submissions s ON s.player_id = p.id
      WHERE tp.team_id = $1
        AND p.user_id = $2
      GROUP BY p.id, u.id`,
    [teamId, playerId]
  );

  return result.rows[0] || null;
}

function mapPlayer(row, teamId) {
  const worth = Math.max(0, Number(row.latest_worth || row.valuation || 0));
  const points = Math.max(0, Number(row.total_points || 0));

  return {
    id: String(row.player_id),
    userId: String(row.user_id),
    teamId: String(teamId),
    leagueId: String(row.league_id),
    status: 'active',
    courseLoad: 0,
    worth,
    points,
    lastUpdate: null,
    gradeStatus: Number(row.pending_items || 0) > 0 ? 'pending' : 'approved',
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

function clampNonNegative(value) {
  return Math.max(0, Number(value || 0));
}

// GET /api/v1/teams/:teamId/players/:playerId
router.get('/:playerId', verifyToken, async (req, res) => {
  try {
    const team = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const player = await fetchPlayer(req.params.teamId, req.params.playerId);
    if (!player) return res.status(404).json({ error: 'Player not found on this team' });

    res.json({ player: mapPlayer(player, req.params.teamId) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/teams/:teamId/players/:playerId/recent-changes
router.get('/:playerId/recent-changes', verifyToken, async (req, res) => {
  try {
    const team = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT a.name AS title,
              pt.scored_at,
              pt.net_worth,
              LAG(pt.net_worth) OVER (ORDER BY pt.scored_at) AS previous_worth
         FROM players p
         JOIN points pt ON pt.player_id = p.id
         LEFT JOIN assignments a ON a.id = pt.assignment_id
        WHERE p.user_id = $1
          AND p.league_id = $2
        ORDER BY pt.scored_at DESC
        LIMIT 5`,
      [req.params.playerId, team.league_id]
    );

    res.json({
      changes: result.rows.map((row, index) => ({
        id: `${req.params.playerId}-change-${index + 1}`,
        title: row.title || 'Worth update',
        dateLabel: row.scored_at ? String(row.scored_at).slice(5, 10) : '',
        worthImpact: clampNonNegative(row.net_worth) - clampNonNegative(row.previous_worth),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/teams/:teamId/players/:playerId/assessments
router.get('/:playerId/assessments', verifyToken, async (req, res) => {
  try {
    const team = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT s.id,
              COALESCE(p.course, 'Course') AS course,
              a.component AS type,
              a.name AS assessment,
              CASE
                WHEN s.status = 'approved' THEN COALESCE(CAST(s.raw_score AS TEXT), 'Approved')
                WHEN s.status = 'pending' THEN 'Pending'
                ELSE 'Rejected'
              END AS grade,
              COALESCE(pt.points_earned, 0)::numeric AS points,
              COALESCE(pt.net_worth, p.valuation)::numeric AS worth_impact,
              s.evidence_url AS evidence,
              s.status
         FROM players p
         LEFT JOIN submissions s ON s.player_id = p.id
         LEFT JOIN assignments a ON a.id = s.assignment_id
         LEFT JOIN points pt ON pt.player_id = p.id AND pt.assignment_id = s.assignment_id
        WHERE p.user_id = $1
          AND p.league_id = $2
        ORDER BY s.submitted_at DESC NULLS LAST, s.id DESC`,
      [req.params.playerId, team.league_id]
    );

    res.json({
      assessments: result.rows.map((row) => ({
        id: String(row.id),
        course: row.course,
        type: row.type || 'Assessment',
        assessment: row.assessment || 'Assessment',
        grade: row.grade,
        points: Math.max(0, Number(row.points || 0)),
        worthImpact: Math.max(0, Number(row.worth_impact || 0)),
        evidence: row.evidence || '-',
        status: row.status || 'pending',
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:playerId/nudge', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

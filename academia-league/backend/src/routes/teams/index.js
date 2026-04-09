const router = require('express').Router({ mergeParams: true });
const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

async function getTeam(teamId) {
  const result = await pool.query(
    `SELECT t.*, l.name AS league_name, l.budget_limit, l.status AS league_status
       FROM teams t
       JOIN leagues l ON l.id = t.league_id
      WHERE t.id = $1`,
    [teamId]
  );

  return result.rows[0] || null;
}

async function assertLeagueMember(leagueId, userId) {
  const result = await pool.query(
    `SELECT * FROM league_memberships
      WHERE league_id = $1
        AND user_id = $2
        AND status = 'active'`,
    [leagueId, userId]
  );

  return result.rows[0] || null;
}

async function assertTeamAccess(teamId, userId) {
  const team = await getTeam(teamId);
  if (!team) return { team: null, membership: null };

  const membership = await assertLeagueMember(team.league_id, userId);
  return { team, membership };
}

function buildWorthTrend(totalPoints, budgetRemaining) {
  const currentWorth = Number(totalPoints || 0) + Number(budgetRemaining || 0);
  return [
    { week: 'Week 1', value: Math.round(currentWorth * 0.72) },
    { week: 'Week 2', value: Math.round(currentWorth * 0.81) },
    { week: 'Week 3', value: Math.round(currentWorth * 0.9) },
    { week: 'Week 4', value: Math.round(currentWorth * 0.96) },
    { week: 'Week 5', value: Math.round(currentWorth) },
  ];
}

async function fetchTopPerformers(teamId) {
  const result = await pool.query(
    `SELECT p.id,
            p.user_id,
            p.display_name,
            p.course,
            p.total_points,
            COALESCE(MAX(pt.net_worth), p.valuation) AS worth
       FROM team_picks tp
       JOIN players p ON p.id = tp.player_id
       LEFT JOIN points pt ON pt.player_id = p.id
      WHERE tp.team_id = $1
      GROUP BY p.id
      ORDER BY p.total_points DESC`,
    [teamId]
  );

  return result.rows;
}

async function fetchPointsByCourse(teamId) {
  const result = await pool.query(
    `SELECT COALESCE(p.course, 'General') AS course,
            COALESCE(SUM(pt.points_earned), 0)::numeric AS points
       FROM team_picks tp
       JOIN players p ON p.id = tp.player_id
       LEFT JOIN points pt ON pt.player_id = p.id
      WHERE tp.team_id = $1
      GROUP BY COALESCE(p.course, 'General')
      ORDER BY points DESC, course ASC`,
    [teamId]
  );

  return result.rows;
}

async function fetchUpcomingDeadlines(leagueId, teamId) {
  const result = await pool.query(
    `SELECT a.id,
            COALESCE(p.course, 'Course') AS course,
            a.name,
            COALESCE(p.course, 'Course') AS code,
            a.due_date
       FROM assignments a
       LEFT JOIN team_picks tp ON tp.team_id = $2
       LEFT JOIN players p ON p.id = tp.player_id
      WHERE a.league_id = $1
        AND a.due_date >= CURRENT_DATE
      GROUP BY a.id, p.course
      ORDER BY a.due_date ASC
      LIMIT 5`,
    [leagueId, teamId]
  );

  return result.rows;
}

// GET /api/v1/leagues/:leagueId/teams
router.get('/', verifyToken, async (req, res) => {
  try {
    if (!req.params.leagueId) {
      return res.status(400).json({ error: 'leagueId route parameter is required' });
    }

    const membership = await assertLeagueMember(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT t.id,
              t.name,
              t.owner_id,
              t.budget_remaining,
              t.created_at,
              u.display_name AS owner_name,
              COALESCE(SUM(p.points_earned), 0)::numeric AS total_points,
              RANK() OVER (ORDER BY COALESCE(SUM(p.points_earned), 0) DESC) AS rank
         FROM teams t
         JOIN users u ON u.id = t.owner_id
         LEFT JOIN team_picks tp ON tp.team_id = t.id
         LEFT JOIN points p ON p.player_id = tp.player_id
        WHERE t.league_id = $1
        GROUP BY t.id, u.display_name
        ORDER BY rank ASC, t.created_at ASC`,
      [req.params.leagueId]
    );

    res.json({ teams: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId
router.get('/:teamId', verifyToken, async (req, res) => {
  try {
    const { team, membership } = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const summary = await pool.query(
      `SELECT COALESCE(SUM(p.points_earned), 0)::numeric AS total_points,
              COUNT(DISTINCT tp.player_id) AS player_count
         FROM team_picks tp
         LEFT JOIN points p ON p.player_id = tp.player_id
        WHERE tp.team_id = $1`,
      [team.id]
    );

    res.json({
      team: {
        ...team,
        total_points: Number(summary.rows[0]?.total_points || 0),
        player_count: Number(summary.rows[0]?.player_count || 0),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:teamId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.delete('/:teamId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/dashboard
router.get('/:teamId/dashboard', verifyToken, async (req, res) => {
  try {
    const { team, membership } = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const [summaryResult, topTeamsResult, deadlinesResult] = await Promise.all([
      pool.query(
        `SELECT COALESCE(SUM(p.points_earned), 0)::numeric AS total_points,
                COUNT(DISTINCT tp.player_id) AS roster_count
           FROM team_picks tp
           LEFT JOIN points p ON p.player_id = tp.player_id
          WHERE tp.team_id = $1`,
        [team.id]
      ),
      pool.query(
        `SELECT t.id, t.name,
                COALESCE(SUM(p.points_earned), 0)::numeric AS points,
                RANK() OVER (ORDER BY COALESCE(SUM(p.points_earned), 0) DESC) AS rank
           FROM teams t
           LEFT JOIN team_picks tp ON tp.team_id = t.id
           LEFT JOIN points p ON p.player_id = tp.player_id
          WHERE t.league_id = $1
          GROUP BY t.id
          ORDER BY rank ASC
          LIMIT 5`,
        [team.league_id]
      ),
      fetchUpcomingDeadlines(team.league_id, team.id),
    ]);

    const totalPoints = Number(summaryResult.rows[0]?.total_points || 0);
    const rosterCount = Number(summaryResult.rows[0]?.roster_count || 0);

    res.json({
      team: {
        ...team,
        total_points: totalPoints,
        roster_count: rosterCount,
      },
      team_performance: {
        points_this_week: Math.round(totalPoints * 0.18),
        points_this_month: Math.round(totalPoints * 0.42),
        best_performer: topTeamsResult.rows[0]?.name || team.name,
      },
      top_teams: topTeamsResult.rows,
      upcoming_deadlines: deadlinesResult.map((entry) => ({
        ...entry,
        status: 'Reminder!',
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/teams/:teamId/analytics
router.get('/:teamId/analytics', verifyToken, async (req, res) => {
  try {
    const { team, membership } = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const [summaryResult, performers, pointsByCourse, deadlines] = await Promise.all([
      pool.query(
        `SELECT COALESCE(SUM(p.points_earned), 0)::numeric AS total_points
           FROM team_picks tp
           LEFT JOIN points p ON p.player_id = tp.player_id
          WHERE tp.team_id = $1`,
        [team.id]
      ),
      fetchTopPerformers(team.id),
      fetchPointsByCourse(team.id),
      fetchUpcomingDeadlines(team.league_id, team.id),
    ]);

    const totalPoints = Number(summaryResult.rows[0]?.total_points || 0);
    const topPerformer = performers[0] || null;
    const bottomPerformer = performers[performers.length - 1] || null;

    res.json({
      worth_trend: buildWorthTrend(totalPoints, team.budget_remaining),
      top_performers: {
        top: topPerformer
          ? { name: topPerformer.display_name, points: Number(topPerformer.total_points || 0) }
          : null,
        bottom: bottomPerformer
          ? { name: bottomPerformer.display_name, points: Number(bottomPerformer.total_points || 0) }
          : null,
      },
      points_by_course: pointsByCourse.map((entry, index) => ({
        course: entry.course,
        points: Number(entry.points || 0),
        color: ['#2563eb', '#dc2626', '#059669', '#7c3aed', '#ea580c', '#0891b2'][index % 6],
      })),
      upcoming_deadlines: deadlines.map((entry) => ({
        ...entry,
        status: 'Reminder!',
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/teams/:teamId/settings
router.get('/:teamId/settings', verifyToken, async (req, res) => {
  try {
    const { team, membership } = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    res.json({
      settings: team.settings || {},
      team: {
        id: team.id,
        name: team.name,
        budget_remaining: team.budget_remaining,
        league_id: team.league_id,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:teamId/settings', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.post('/:teamId/leave', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

const router = require('express').Router({ mergeParams: true });
const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

function normalizeTeamId(teamId) {
  const parsed = Number(teamId);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

async function getTeam(teamId) {
  const normalizedTeamId = normalizeTeamId(teamId);
  if (!normalizedTeamId) return null;

  const result = await pool.query(
    `SELECT t.*, l.name AS league_name, l.budget_limit, l.status AS league_status
       FROM teams t
       JOIN leagues l ON l.id = t.league_id
      WHERE t.id = $1`,
    [normalizedTeamId]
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

function canManageTeam(team, membership, userId) {
  return Boolean(
    team
    && membership
    && (String(team.owner_id) === String(userId) || membership.role === 'admin')
  );
}

<<<<<<< Updated upstream
=======
async function getTeamActiveRosterCount(teamId, db = pool) {
  const result = await db.query(
    `SELECT COUNT(DISTINCT player_id)::integer AS player_count
       FROM team_picks
      WHERE team_id = $1
        AND released_at IS NULL`,
    [teamId]
  );

  return Number(result.rows[0]?.player_count || 0);
}

>>>>>>> Stashed changes
async function fetchWorthTrend(teamId, budgetRemaining) {
  const result = await pool.query(
    `SELECT DATE_TRUNC('week', p.scored_at)::date AS week_start,
            COALESCE(SUM(p.points_earned), 0)::numeric AS points_earned
       FROM team_picks tp
       JOIN points p ON p.player_id = tp.player_id
      WHERE tp.team_id = $1
        AND p.scored_at IS NOT NULL
      GROUP BY DATE_TRUNC('week', p.scored_at)::date
      ORDER BY week_start ASC`,
    [teamId]
  );

  const currentBudgetRemaining = Number(budgetRemaining || 0);
  const series = [];
  let runningPoints = 0;

  for (const row of result.rows) {
    runningPoints += Number(row.points_earned || 0);
    series.push({
      week: new Date(row.week_start).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      value: Math.round(runningPoints + currentBudgetRemaining),
    });
  }

  if (series.length === 0) {
    series.push({
      week: 'Current',
      value: Math.round(currentBudgetRemaining),
    });
  }

  return series.slice(-6);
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
              CASE
                WHEN $2::integer IS NOT NULL AND t.id = $2::integer THEN TRUE
                ELSE FALSE
              END AS is_current_user_team,
              COALESCE(SUM(p.points_earned), 0)::numeric AS total_points,
              RANK() OVER (ORDER BY COALESCE(SUM(p.points_earned), 0) DESC) AS rank
         FROM teams t
         JOIN users u ON u.id = t.owner_id
         LEFT JOIN team_picks tp ON tp.team_id = t.id
         LEFT JOIN points p ON p.player_id = tp.player_id
        WHERE t.league_id = $1
        GROUP BY t.id, u.display_name
        ORDER BY rank ASC, t.created_at ASC`,
      [req.params.leagueId, membership.team_id || null]
    );

    res.json({ teams: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    if (!req.params.leagueId) {
      return res.status(400).json({ error: 'leagueId route parameter is required' });
    }

    const membership = await assertLeagueMember(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });
    if (membership.role === 'admin') {
      return res.status(403).json({ error: 'League owners manage the league and do not create participant teams' });
    }
    if (membership.team_id) {
      const existingTeam = await getTeam(membership.team_id);
      return res.status(200).json({ team: existingTeam });
    }

    const requestedName = String(req.body?.name || '').trim();
    if (!requestedName) {
      return res.status(400).json({ error: 'Team name is required' });
    }

    const leagueResult = await pool.query(
      'SELECT budget_limit FROM leagues WHERE id = $1',
      [req.params.leagueId]
    );
    if (leagueResult.rows.length === 0) {
      return res.status(404).json({ error: 'League not found' });
    }

    const teamResult = await pool.query(
      `INSERT INTO teams (league_id, owner_id, name, budget_remaining)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.params.leagueId, req.user.id, requestedName, Number(leagueResult.rows[0].budget_limit || 1000)]
    );

    await pool.query(
      `UPDATE league_memberships
          SET team_id = $1,
              team_role = 'captain'
        WHERE league_id = $2
          AND user_id = $3`,
      [teamResult.rows[0].id, req.params.leagueId, req.user.id]
    );

    res.status(201).json({ team: teamResult.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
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

router.patch('/:teamId', verifyToken, async (req, res) => {
  try {
    const { team, membership } = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (!membership) return res.status(403).json({ error: 'Forbidden' });
    if (!canManageTeam(team, membership, req.user.id)) {
      return res.status(403).json({ error: 'Only the team owner or league admin can update this team' });
    }

    const name = req.body?.name !== undefined ? String(req.body.name || '').trim() : undefined;
    if (name !== undefined && !name) {
      return res.status(400).json({ error: 'Team name cannot be empty' });
    }

    const result = await pool.query(
      `UPDATE teams
          SET name = COALESCE($1, name)
        WHERE id = $2
        RETURNING *`,
      [name || null, req.params.teamId]
    );

    res.json({ team: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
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

    const [summaryResult, topTeamsResult, deadlinesResult, topPerformers] = await Promise.all([
      pool.query(
        `SELECT COALESCE(SUM(p.points_earned), 0)::numeric AS total_points,
                COUNT(DISTINCT tp.player_id) AS roster_count,
                COALESCE(
                  SUM(
                    CASE
                      WHEN p.scored_at >= NOW() - INTERVAL '7 days' THEN p.points_earned
                      ELSE 0
                    END
                  ),
                  0
                )::numeric AS points_this_week,
                COALESCE(
                  SUM(
                    CASE
                      WHEN p.scored_at >= DATE_TRUNC('month', NOW()) THEN p.points_earned
                      ELSE 0
                    END
                  ),
                  0
                )::numeric AS points_this_month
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
      fetchTopPerformers(team.id),
    ]);

    const totalPoints = Number(summaryResult.rows[0]?.total_points || 0);
    const rosterCount = Number(summaryResult.rows[0]?.roster_count || 0);
    const pointsThisWeek = Number(summaryResult.rows[0]?.points_this_week || 0);
    const pointsThisMonth = Number(summaryResult.rows[0]?.points_this_month || 0);

    res.json({
      team: {
        ...team,
        total_points: totalPoints,
        roster_count: rosterCount,
      },
      team_performance: {
        points_this_week: pointsThisWeek,
        points_this_month: pointsThisMonth,
        best_performer: topPerformers[0]?.display_name || null,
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

    const [summaryResult, performers, pointsByCourse, deadlines, worthTrend] = await Promise.all([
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
      fetchWorthTrend(team.id, team.budget_remaining),
    ]);

    const totalPoints = Number(summaryResult.rows[0]?.total_points || 0);
    const topPerformer = performers[0] || null;
    const bottomPerformer = performers[performers.length - 1] || null;

    res.json({
      worth_trend: worthTrend,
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

router.patch('/:teamId/settings', verifyToken, async (req, res) => {
  try {
    const { team, membership } = await assertTeamAccess(req.params.teamId, req.user.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (!membership) return res.status(403).json({ error: 'Forbidden' });
    if (!canManageTeam(team, membership, req.user.id)) {
      return res.status(403).json({ error: 'Only the team owner or league admin can update this team' });
    }

    const settings =
      req.body && typeof req.body.settings === 'object' && req.body.settings !== null
        ? req.body.settings
        : null;

    if (!settings) {
      return res.status(400).json({ error: 'settings object is required' });
    }

    const result = await pool.query(
      `UPDATE teams
          SET settings = COALESCE(settings, '{}'::jsonb) || $1::jsonb
        WHERE id = $2
        RETURNING settings`,
      [JSON.stringify(settings), req.params.teamId]
    );

    res.json({ settings: result.rows[0]?.settings || {} });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:teamId/leave', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

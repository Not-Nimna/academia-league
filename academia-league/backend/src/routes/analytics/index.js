const router = require('express').Router({ mergeParams: true });
const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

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

async function assertMember(leagueId, userId) {
  const r = await pool.query(
    'SELECT id FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );
  return r.rows.length > 0;
}

async function ensureLeagueTeamsExist(leagueId) {
  await pool.query(
    `INSERT INTO teams (league_id, owner_id, name, budget_remaining, settings)
     SELECT
       lm.league_id,
       lm.user_id,
       CONCAT(COALESCE(NULLIF(u.display_name, ''), u.username, 'Participant'), '''s Team'),
       l.budget_limit,
       '{}'::jsonb
     FROM league_memberships lm
     JOIN users u ON u.id = lm.user_id
     JOIN leagues l ON l.id = lm.league_id
     LEFT JOIN teams t ON t.league_id = lm.league_id AND t.owner_id = lm.user_id
     WHERE lm.league_id = $1
       AND lm.role = 'member'
       AND lm.status = 'active'
       AND t.id IS NULL`,
    [leagueId]
  );

  if (!(await membershipTeamColumnsAvailable())) {
    return;
  }

  await pool.query(
    `UPDATE league_memberships lm
        SET team_id = t.id,
            team_role = COALESCE(lm.team_role, 'captain')
       FROM teams t
      WHERE lm.league_id = $1
        AND lm.role = 'member'
        AND lm.status = 'active'
        AND t.league_id = lm.league_id
        AND t.owner_id = lm.user_id
        AND (lm.team_id IS NULL OR lm.team_role IS NULL)`,
    [leagueId]
  );
}

// GET /api/v1/leagues/:leagueId/dashboard
router.get('/dashboard', verifyToken, async (req, res) => {
  const { leagueId } = req.params;
  try {
    if (!await assertMember(leagueId, req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this league' });
    }

    await ensureLeagueTeamsExist(leagueId);

    const [leagueRes, leaderboardRes, activityRes, upcomingRes, myTeamRes] = await Promise.all([
      pool.query('SELECT * FROM leagues WHERE id = $1', [leagueId]),

      pool.query(
        `SELECT t.id, t.name, u.display_name as owner_name,
                COALESCE(team_points.total_points, 0)::numeric as total_points,
                COALESCE(active_roster.player_count, 0)::integer as player_count
         FROM teams t
         JOIN users u ON u.id = t.owner_id
         LEFT JOIN LATERAL (
           SELECT COALESCE(SUM(points_earned), 0)::numeric AS total_points
             FROM points p
            WHERE p.team_id = t.id
         ) team_points ON TRUE
         LEFT JOIN LATERAL (
           SELECT COUNT(DISTINCT tp.player_id) AS player_count
             FROM team_picks tp
            WHERE tp.team_id = t.id
              AND tp.released_at IS NULL
         ) active_roster ON TRUE
         WHERE t.league_id = $1
         ORDER BY total_points DESC
         LIMIT 5`,
        [leagueId]
      ),

      pool.query(
        `SELECT af.*, u.display_name as actor_name
         FROM activity_feed af
         LEFT JOIN users u ON u.id = af.actor_id
         WHERE af.league_id = $1
         ORDER BY af.created_at DESC
         LIMIT 5`,
        [leagueId]
      ),

      pool.query(
        `SELECT * FROM assignments
         WHERE league_id = $1 AND due_date >= CURRENT_DATE
         ORDER BY due_date ASC
         LIMIT 3`,
        [leagueId]
      ),

      pool.query(
        `SELECT t.id, t.name, t.budget_remaining,
                COALESCE(team_points.total_points, 0)::numeric as total_points,
                COALESCE(active_roster.player_count, 0)::integer as player_count
         FROM teams t
         LEFT JOIN LATERAL (
           SELECT COALESCE(SUM(points_earned), 0)::numeric AS total_points
             FROM points p
            WHERE p.team_id = t.id
         ) team_points ON TRUE
         LEFT JOIN LATERAL (
           SELECT COUNT(DISTINCT tp.player_id) AS player_count
             FROM team_picks tp
            WHERE tp.team_id = t.id
              AND tp.released_at IS NULL
         ) active_roster ON TRUE
         WHERE t.league_id = $1 AND t.owner_id = $2`,
        [leagueId, req.user.id]
      ),
    ]);

    if (leagueRes.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    res.json({
      league: leagueRes.rows[0],
      leaderboard: leaderboardRes.rows,
      recent_activity: activityRes.rows,
      upcoming_events: upcomingRes.rows,
      my_team: myTeamRes.rows[0] || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/leaderboard
router.get('/leaderboard', verifyToken, async (req, res) => {
  const { leagueId } = req.params;
  try {
    if (!await assertMember(leagueId, req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this league' });
    }

    await ensureLeagueTeamsExist(leagueId);

    const result = await pool.query(
      `SELECT t.id, t.name, t.budget_remaining,
              u.id as owner_id, u.display_name as owner_name,
              COALESCE(team_points.total_points, 0)::numeric as total_points,
              COALESCE(active_roster.player_count, 0)::integer as player_count,
              RANK() OVER (ORDER BY COALESCE(team_points.total_points, 0) DESC) as rank
       FROM teams t
       JOIN users u ON u.id = t.owner_id
       LEFT JOIN LATERAL (
         SELECT COALESCE(SUM(points_earned), 0)::numeric AS total_points
           FROM points p
          WHERE p.team_id = t.id
       ) team_points ON TRUE
       LEFT JOIN LATERAL (
         SELECT COUNT(DISTINCT tp.player_id) AS player_count
           FROM team_picks tp
          WHERE tp.team_id = t.id
            AND tp.released_at IS NULL
       ) active_roster ON TRUE
       WHERE t.league_id = $1
       ORDER BY total_points DESC`,
      [leagueId]
    );

    res.json({ leaderboard: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/analytics/points-over-time
router.get('/analytics/points-over-time', verifyToken, async (req, res) => {
  const { leagueId } = req.params;
  const interval = req.query.interval || 'day';
  const validIntervals = { day: 'day', week: 'week', month: 'month' };
  const trunc = validIntervals[interval] || 'day';

  try {
    if (!await assertMember(leagueId, req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this league' });
    }

    await ensureLeagueTeamsExist(leagueId);

    const rows = await pool.query(
      `SELECT t.id as team_id, t.name as team_name,
              DATE_TRUNC($1, p.scored_at) as period,
              SUM(p.points_earned)::numeric as points_in_period
       FROM points p
       JOIN players pl ON pl.id = p.player_id
       JOIN teams t ON t.id = p.team_id
       WHERE pl.league_id = $2
       GROUP BY t.id, t.name, DATE_TRUNC($1, p.scored_at)
       ORDER BY period ASC, t.id`,
      [trunc, leagueId]
    );

    // compute cumulative per team in JS
    const cumulative = {};
    const result = rows.rows.map(row => {
      if (!cumulative[row.team_id]) cumulative[row.team_id] = 0;
      cumulative[row.team_id] += parseFloat(row.points_in_period);
      return {
        team_id: row.team_id,
        team_name: row.team_name,
        period: row.period,
        points_in_period: parseFloat(row.points_in_period),
        cumulative_points: cumulative[row.team_id],
      };
    });

    res.json({ interval: trunc, series: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/analytics/team-value-over-time
router.get('/analytics/team-value-over-time', verifyToken, async (req, res) => {
  const { leagueId } = req.params;
  const interval = req.query.interval || 'day';
  const validIntervals = { day: 'day', week: 'week', month: 'month' };
  const trunc = validIntervals[interval] || 'day';

  try {
    if (!await assertMember(leagueId, req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this league' });
    }

    await ensureLeagueTeamsExist(leagueId);

    // draft baseline: initial team value = sum(cost_at_draft) per team
    const baselineRes = await pool.query(
      `SELECT t.id as team_id, t.name as team_name,
              COALESCE(SUM(tp.cost_at_draft), 0)::numeric as draft_value,
              MIN(tp.drafted_at) as drafted_at
       FROM teams t
       LEFT JOIN team_picks tp
         ON tp.team_id = t.id
        AND tp.released_at IS NULL
       WHERE t.league_id = $1
       GROUP BY t.id, t.name`,
      [leagueId]
    );

    // net_worth snapshots from points table represent player valuations at scoring time
    const snapshotsRes = await pool.query(
      `SELECT t.id as team_id, t.name as team_name,
              DATE_TRUNC($1, p.scored_at) as period,
              SUM(p.net_worth)::numeric as player_value_sum
       FROM points p
       JOIN players pl ON pl.id = p.player_id
       JOIN teams t ON t.id = p.team_id
       WHERE pl.league_id = $2 AND p.net_worth IS NOT NULL
       GROUP BY t.id, t.name, DATE_TRUNC($1, p.scored_at)
       ORDER BY period ASC, t.id`,
      [trunc, leagueId]
    );

    res.json({
      interval: trunc,
      baselines: baselineRes.rows,
      snapshots: snapshotsRes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/analytics/comparison
router.get('/analytics/comparison', verifyToken, async (req, res) => {
  const { leagueId } = req.params;

  try {
    if (!await assertMember(leagueId, req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this league' });
    }

    await ensureLeagueTeamsExist(leagueId);

    // optional ?teamIds=1,2,3 filter
    let teamFilter = '';
    const params = [leagueId];
    if (req.query.teamIds) {
      const ids = req.query.teamIds.split(',').map(Number).filter(n => Number.isInteger(n) && n > 0);
      if (ids.length > 0) {
        params.push(ids);
        teamFilter = `AND t.id = ANY($${params.length})`;
      }
    }

    const result = await pool.query(
      `SELECT t.id, t.name, t.budget_remaining,
              u.display_name as owner_name,
              COALESCE(team_points.total_points, 0)::numeric as total_points,
              COALESCE(active_roster.player_count, 0)::integer as player_count,
              COALESCE(team_points.best_single_score, 0)::numeric as best_single_score,
              COALESCE(team_points.avg_points_per_score, 0)::numeric as avg_points_per_score,
              COALESCE(team_points.scored_assignments, 0)::integer as scored_assignments
       FROM teams t
       JOIN users u ON u.id = t.owner_id
       LEFT JOIN LATERAL (
         SELECT COALESCE(SUM(points_earned), 0)::numeric AS total_points,
                COALESCE(MAX(points_earned), 0)::numeric AS best_single_score,
                COALESCE(AVG(points_earned), 0)::numeric AS avg_points_per_score,
                COUNT(DISTINCT assignment_id) AS scored_assignments
           FROM points p
          WHERE p.team_id = t.id
       ) team_points ON TRUE
       LEFT JOIN LATERAL (
         SELECT COUNT(DISTINCT tp.player_id) AS player_count
           FROM team_picks tp
          WHERE tp.team_id = t.id
            AND tp.released_at IS NULL
       ) active_roster ON TRUE
       WHERE t.league_id = $1 ${teamFilter}
       ORDER BY total_points DESC`,
      params
    );

    res.json({ comparison: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/analytics/projections
router.get('/analytics/projections', verifyToken, async (req, res) => {
  const { leagueId } = req.params;

  try {
    if (!await assertMember(leagueId, req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this league' });
    }

    await ensureLeagueTeamsExist(leagueId);

    const leagueRes = await pool.query('SELECT end_date FROM leagues WHERE id = $1', [leagueId]);
    if (leagueRes.rows.length === 0) return res.status(404).json({ error: 'League not found' });
    const endDate = leagueRes.rows[0].end_date;

    // get earliest scoring date and total points per team
    const statsRes = await pool.query(
      `SELECT t.id as team_id, t.name as team_name,
              COALESCE(SUM(p.points_earned), 0)::numeric as total_points,
              MIN(p.scored_at) as first_scored,
              MAX(p.scored_at) as last_scored,
              COUNT(DISTINCT DATE_TRUNC('day', p.scored_at)) as active_days
       FROM teams t
       LEFT JOIN points p ON p.team_id = t.id
       WHERE t.league_id = $1
       GROUP BY t.id, t.name`,
      [leagueId]
    );

    const now = new Date();
    const projections = statsRes.rows.map(row => {
      const totalPoints = parseFloat(row.total_points);
      const activeDays = parseInt(row.active_days) || 1;
      const firstScored = row.first_scored ? new Date(row.first_scored) : now;
      const daysElapsed = Math.max(1, Math.ceil((now - firstScored) / (1000 * 60 * 60 * 24)));
      const pointsPerDay = totalPoints / daysElapsed;

      let projectedTotal = totalPoints;
      if (endDate) {
        const daysRemaining = Math.max(0, Math.ceil((new Date(endDate) - now) / (1000 * 60 * 60 * 24)));
        projectedTotal = totalPoints + pointsPerDay * daysRemaining;
      }

      return {
        team_id: row.team_id,
        team_name: row.team_name,
        current_points: totalPoints,
        points_per_day: parseFloat(pointsPerDay.toFixed(2)),
        projected_total: parseFloat(projectedTotal.toFixed(2)),
        days_active: activeDays,
      };
    });

    projections.sort((a, b) => b.projected_total - a.projected_total);
    res.json({ end_date: endDate, projections });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/events/upcoming
router.get('/events/upcoming', verifyToken, async (req, res) => {
  const { leagueId } = req.params;
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  try {
    if (!await assertMember(leagueId, req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this league' });
    }

    const result = await pool.query(
      `SELECT a.*,
              COUNT(DISTINCT s.id) as submission_count,
              COUNT(DISTINCT p.id) as point_count
       FROM assignments a
       LEFT JOIN submissions s ON s.assignment_id = a.id AND s.status = 'pending'
       LEFT JOIN points p ON p.assignment_id = a.id
       WHERE a.league_id = $1 AND a.due_date >= CURRENT_DATE
       GROUP BY a.id
       ORDER BY a.due_date ASC
       LIMIT $2`,
      [leagueId, limit]
    );

    res.json({ events: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

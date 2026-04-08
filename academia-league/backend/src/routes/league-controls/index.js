const router = require('express').Router({ mergeParams: true });

const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

async function getMembership(leagueId, userId) {
  const result = await pool.query(
    'SELECT * FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );
  return result.rows[0] || null;
}

async function requireAdminAccess(leagueId, userId) {
  const membership = await getMembership(leagueId, userId);
  return membership && membership.role === 'admin' ? membership : null;
}

async function getLeagueSnapshot(leagueId) {
  const [league, memberships, teams, players, activity] = await Promise.all([
    pool.query('SELECT * FROM leagues WHERE id = $1', [leagueId]),
    pool.query('SELECT * FROM league_memberships WHERE league_id = $1 ORDER BY joined_at ASC', [leagueId]),
    pool.query('SELECT * FROM teams WHERE league_id = $1 ORDER BY created_at ASC', [leagueId]),
    pool.query('SELECT * FROM players WHERE league_id = $1 ORDER BY created_at ASC', [leagueId]),
    pool.query('SELECT * FROM activity_feed WHERE league_id = $1 ORDER BY created_at DESC', [leagueId]),
  ]);

  return {
    league: league.rows[0] || null,
    memberships: memberships.rows,
    teams: teams.rows,
    players: players.rows,
    activity: activity.rows,
  };
}

// POST /api/v1/leagues/:leagueId/lock
router.post('/lock', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `UPDATE leagues
          SET status = 'locked'
        WHERE id = $1
        RETURNING *`,
      [req.params.leagueId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    res.json({ league: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/unlock
router.post('/unlock', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `UPDATE leagues
          SET status = 'active'
        WHERE id = $1
        RETURNING *`,
      [req.params.leagueId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    res.json({ league: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/archive
router.post('/archive', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `UPDATE leagues
          SET status = 'archived'
        WHERE id = $1
        RETURNING *`,
      [req.params.leagueId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    res.json({ league: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/reset
router.post('/reset', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    await client.query('BEGIN');

    await client.query(
      `DELETE FROM submissions
        WHERE player_id IN (SELECT id FROM players WHERE league_id = $1)`,
      [req.params.leagueId]
    );
    await client.query(
      `DELETE FROM points
        WHERE player_id IN (SELECT id FROM players WHERE league_id = $1)`,
      [req.params.leagueId]
    );
    await client.query(
      `DELETE FROM team_picks
        WHERE team_id IN (SELECT id FROM teams WHERE league_id = $1)`,
      [req.params.leagueId]
    );
    await client.query('DELETE FROM activity_feed WHERE league_id = $1', [req.params.leagueId]);
    await client.query(
      `UPDATE players
          SET total_points = 0
        WHERE league_id = $1`,
      [req.params.leagueId]
    );
    await client.query(
      `UPDATE draft_sessions
          SET status = 'pending',
              current_round = 1,
              current_pick = 1,
              started_at = NULL,
              completed_at = NULL
        WHERE league_id = $1`,
      [req.params.leagueId]
    );
    await client.query(
      `UPDATE draft_order
          SET picked_player_id = NULL,
              picked_at = NULL
        WHERE draft_session_id IN (SELECT id FROM draft_sessions WHERE league_id = $1)`,
      [req.params.leagueId]
    );

    await client.query('COMMIT');
    res.json({ message: 'League data reset' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// DELETE /api/v1/leagues/:leagueId/permanent
router.delete('/permanent', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query('DELETE FROM leagues WHERE id = $1 RETURNING id', [req.params.leagueId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

    res.json({ message: 'League permanently deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/export
router.get('/export', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const snapshot = await getLeagueSnapshot(req.params.leagueId);
    if (!snapshot.league) return res.status(404).json({ error: 'League not found' });

    const [scoringRules, scoringCategories, bonusRules, draftSession, draftOrder, invitations] = await Promise.all([
      pool.query('SELECT * FROM scoring_rules WHERE league_id = $1', [req.params.leagueId]),
      pool.query('SELECT * FROM scoring_categories WHERE league_id = $1 ORDER BY id ASC', [req.params.leagueId]),
      pool.query('SELECT * FROM bonus_rules WHERE league_id = $1 ORDER BY id ASC', [req.params.leagueId]),
      pool.query('SELECT * FROM draft_sessions WHERE league_id = $1', [req.params.leagueId]),
      pool.query(
        `SELECT * FROM draft_order
          WHERE draft_session_id IN (SELECT id FROM draft_sessions WHERE league_id = $1)
          ORDER BY round_number ASC, pick_number ASC`,
        [req.params.leagueId]
      ),
      pool.query('SELECT * FROM invitations WHERE league_id = $1 ORDER BY created_at DESC', [req.params.leagueId]),
    ]);

    res.json({
      ...snapshot,
      scoring_rules: scoringRules.rows[0] || null,
      scoring_categories: scoringCategories.rows,
      bonus_rules: bonusRules.rows,
      draft_session: draftSession.rows[0] || null,
      draft_order: draftOrder.rows,
      invitations: invitations.rows,
      exported_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

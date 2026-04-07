const router = require('express').Router({ mergeParams: true });
const pool = require('../db');
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/leagues/:leagueId/activity
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT af.*,
              COALESCE(u.display_name, 'System') AS actor_name
         FROM activity_feed af
         LEFT JOIN users u ON u.id = af.actor_id
        WHERE af.league_id = $1
        ORDER BY af.created_at DESC`,
      [req.params.leagueId]
    );

    const activity = result.rows.map((row) => ({
      id: row.id,
      league_id: row.league_id,
      activity_type: row.action,
      actor_name: row.actor_name,
      description: String(row.action || '')
        .split('_')
        .map((segment) => segment[0]?.toUpperCase() + segment.slice(1))
        .join(' '),
      details: row.metadata ? JSON.stringify(row.metadata) : null,
      created_at: row.created_at,
    }));

    res.json({ activity });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/activity/:activityId
router.get('/:activityId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

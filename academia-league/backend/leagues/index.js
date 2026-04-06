const router = require('express').Router();
const pool = require('../db');
const crypto = require('crypto');
const { verifyToken, requireRole } = require('../middleware/auth');

async function getMembership(leagueId, userId) {
  const r = await pool.query(
    'SELECT * FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [leagueId, userId]
  );
  return r.rows[0] || null;
}

async function acceptInvite(client, invite, userId) {
  const existing = await client.query(
    'SELECT id FROM league_memberships WHERE league_id = $1 AND user_id = $2',
    [invite.league_id, userId]
  );
  if (existing.rows.length > 0) return;

  const league = await client.query('SELECT * FROM leagues WHERE id = $1', [invite.league_id]);
  const l = league.rows[0];
  const course = l.courses && l.courses.length > 0 ? l.courses[0] : null;

  const userRow = await client.query('SELECT display_name FROM users WHERE id = $1', [userId]);
  const displayName = userRow.rows[0]?.display_name || null;

  const playerResult = await client.query(
    `INSERT INTO players (league_id, user_id, display_name, course)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [invite.league_id, userId, displayName, course]
  );
  const playerId = playerResult.rows[0].id;

  await client.query(
    `INSERT INTO league_memberships (league_id, user_id, role, status, player_id)
     VALUES ($1, $2, 'member', 'active', $3)`,
    [invite.league_id, userId, playerId]
  );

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
              u.display_name as invited_by_name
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

// GET /api/v1/leagues
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.*, lm.role as my_role, lm.status as my_status,
              (SELECT COUNT(*) FROM league_memberships WHERE league_id = l.id) as member_count,
              (SELECT COUNT(*) FROM teams WHERE league_id = l.id) as team_count
       FROM leagues l
       JOIN league_memberships lm ON lm.league_id = l.id AND lm.user_id = $1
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
router.post('/', verifyToken, requireRole('league_admin'), async (req, res) => {
  const { name, description, max_teams, budget_limit, start_date, end_date, courses, visibility, scoring_model } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const invite_code = crypto.randomBytes(6).toString('hex').toUpperCase();

    const leagueResult = await client.query(
      `INSERT INTO leagues (name, admin_id, description, max_teams, budget_limit, start_date, end_date, courses, visibility, invite_code, scoring_model)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        name, req.user.id, description || null,
        max_teams || 20, budget_limit || 1000.00,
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
      [league.id, JSON.stringify({ 'A+': 100, A: 90, 'B+': 80, B: 70, 'C+': 60, C: 50, D: 40, F: 0 })]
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
      `SELECT max_teams, budget_limit, scoring_model, courses, invite_code, start_date, end_date, visibility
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

    const { max_teams, budget_limit, scoring_model, courses, visibility, start_date, end_date } = req.body;
    const result = await pool.query(
      `UPDATE leagues SET
         max_teams    = COALESCE($1, max_teams),
         budget_limit = COALESCE($2, budget_limit),
         scoring_model = COALESCE($3, scoring_model),
         courses      = COALESCE($4, courses),
         visibility   = COALESCE($5, visibility),
         start_date   = COALESCE($6, start_date),
         end_date     = COALESCE($7, end_date)
       WHERE id = $8 RETURNING *`,
      [max_teams, budget_limit, scoring_model, courses, visibility, start_date, end_date, req.params.leagueId]
    );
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

    const { name, description, max_teams, budget_limit, start_date, end_date, courses, visibility, scoring_model } = req.body;
    const result = await pool.query(
      `UPDATE leagues SET
         name          = COALESCE($1, name),
         description   = COALESCE($2, description),
         max_teams     = COALESCE($3, max_teams),
         budget_limit  = COALESCE($4, budget_limit),
         start_date    = COALESCE($5, start_date),
         end_date      = COALESCE($6, end_date),
         courses       = COALESCE($7, courses),
         visibility    = COALESCE($8, visibility),
         scoring_model = COALESCE($9, scoring_model)
       WHERE id = $10 RETURNING *`,
      [name, description, max_teams, budget_limit, start_date, end_date, courses, visibility, scoring_model, req.params.leagueId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'League not found' });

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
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

async function getOrCreateDraftSession(leagueId, client = pool) {
  const existing = await client.query(
    'SELECT * FROM draft_sessions WHERE league_id = $1',
    [leagueId]
  );
  if (existing.rows[0]) return existing.rows[0];

  const created = await client.query(
    `INSERT INTO draft_sessions (league_id)
     VALUES ($1)
     RETURNING *`,
    [leagueId]
  );
  return created.rows[0];
}

async function buildDraftPayload(leagueId) {
  const session = await getOrCreateDraftSession(leagueId);
  const orderResult = await pool.query(
    `SELECT d.id,
            d.pick_number,
            d.round_number,
            d.picked_player_id,
            d.picked_at,
            d.team_id,
            t.name as team_name,
            u.display_name as owner_name
       FROM draft_order d
       JOIN teams t ON t.id = d.team_id
       JOIN users u ON u.id = t.owner_id
      WHERE d.draft_session_id = $1
      ORDER BY d.round_number ASC, d.pick_number ASC`,
    [session.id]
  );

  return {
    draft: session,
    order: orderResult.rows,
  };
}

async function rebuildDraftOrder(client, leagueId, sessionId, orderedTeamIds) {
  await client.query('DELETE FROM draft_order WHERE draft_session_id = $1', [sessionId]);

  const sessionResult = await client.query(
    'SELECT rounds, snake_draft FROM draft_sessions WHERE id = $1',
    [sessionId]
  );
  const session = sessionResult.rows[0];
  const rounds = Number(session.rounds || 1);
  let overallPick = 1;

  for (let round = 1; round <= rounds; round += 1) {
    const roundTeamIds = session.snake_draft && round % 2 === 0
      ? [...orderedTeamIds].reverse()
      : orderedTeamIds;

    for (const teamId of roundTeamIds) {
      await client.query(
        `INSERT INTO draft_order (draft_session_id, team_id, pick_number, round_number)
         VALUES ($1, $2, $3, $4)`,
        [sessionId, teamId, overallPick, round]
      );
      overallPick += 1;
    }
  }
}

async function getLeagueName(leagueId, client = pool) {
  const result = await client.query('SELECT name FROM leagues WHERE id = $1', [leagueId]);
  return result.rows[0]?.name || 'League';
}

async function logDraftActivity(client, leagueId, actorId, action, sessionId, metadata = {}) {
  await client.query(
    `INSERT INTO activity_feed (league_id, actor_id, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, $3, 'draft_session', $4, $5::jsonb)`,
    [leagueId, actorId || null, action, sessionId || null, JSON.stringify(metadata)]
  );
}

async function notifyLeagueMembers(leagueId, type, title, body, metadata = {}, client = pool) {
  const membersResult = await client.query(
    `SELECT user_id
       FROM league_memberships
      WHERE league_id = $1
        AND status = 'active'
        AND role = 'member'`,
    [leagueId]
  );

  for (const member of membersResult.rows) {
    await client.query(
      `INSERT INTO notifications (user_id, league_id, type, recipient_role, title, body, action_url, metadata)
       VALUES ($1, $2, $3, 'participant', $4, $5, $6, $7::jsonb)`,
      [
        member.user_id,
        leagueId,
        type,
        title,
        body,
        '/notifications',
        JSON.stringify(metadata),
      ]
    );
  }
}

// GET /api/v1/leagues/:leagueId/draft
router.get('/', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    res.json(await buildDraftPayload(req.params.leagueId));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/draft
router.post('/', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const session = await getOrCreateDraftSession(req.params.leagueId);
    res.status(201).json({ draft: session });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId/draft
router.patch('/', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const session = await getOrCreateDraftSession(req.params.leagueId);
    const { status, current_round, current_pick, time_per_pick, rounds, snake_draft, auto_pick } = req.body;

    const result = await pool.query(
      `UPDATE draft_sessions
          SET status = COALESCE($1, status),
              current_round = COALESCE($2, current_round),
              current_pick = COALESCE($3, current_pick),
              time_per_pick = COALESCE($4, time_per_pick),
              rounds = COALESCE($5, rounds),
              snake_draft = COALESCE($6, snake_draft),
              auto_pick = COALESCE($7, auto_pick)
        WHERE id = $8
        RETURNING *`,
      [
        status || null,
        current_round ?? null,
        current_pick ?? null,
        time_per_pick ?? null,
        rounds ?? null,
        snake_draft ?? null,
        auto_pick ?? null,
        session.id,
      ]
    );

    res.json({ draft: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/v1/leagues/:leagueId/draft
router.delete('/', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    await pool.query('DELETE FROM draft_sessions WHERE league_id = $1', [req.params.leagueId]);
    res.json({ message: 'Draft deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId/draft/settings
router.patch('/settings', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const session = await getOrCreateDraftSession(req.params.leagueId);
    const { time_per_pick, rounds, snake_draft, auto_pick } = req.body;

    const result = await pool.query(
      `UPDATE draft_sessions
          SET time_per_pick = COALESCE($1, time_per_pick),
              rounds = COALESCE($2, rounds),
              snake_draft = COALESCE($3, snake_draft),
              auto_pick = COALESCE($4, auto_pick)
        WHERE id = $5
        RETURNING *`,
      [time_per_pick ?? null, rounds ?? null, snake_draft ?? null, auto_pick ?? null, session.id]
    );

    res.json({ draft: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/draft/start
router.post('/start', verifyToken, async (req, res) => {
  const client = await pool.connect();
  let beganTransaction = false;
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const session = await getOrCreateDraftSession(req.params.leagueId, client);
    const leagueName = await getLeagueName(req.params.leagueId, client);

    await client.query('BEGIN');
    beganTransaction = true;
    const result = await client.query(
      `UPDATE draft_sessions
          SET status = 'active',
              started_at = COALESCE(started_at, NOW())
        WHERE id = $1
        RETURNING *`,
      [session.id]
    );
    await notifyLeagueMembers(
      req.params.leagueId,
      'draft_status',
      'Draft Started',
      `${leagueName} draft is now live. Keep an eye on the draft board for your turn.`,
      { status: 'active', draft_id: session.id },
      client
    );
    await logDraftActivity(client, req.params.leagueId, req.user.id, 'draft_started', session.id, {
      status: 'active',
    });
    await client.query('COMMIT');

    res.json({ draft: result.rows[0] });
  } catch (err) {
    if (beganTransaction) await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/:leagueId/draft/pause
router.post('/pause', verifyToken, async (req, res) => {
  const client = await pool.connect();
  let beganTransaction = false;
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const session = await getOrCreateDraftSession(req.params.leagueId, client);
    const leagueName = await getLeagueName(req.params.leagueId, client);

    await client.query('BEGIN');
    beganTransaction = true;
    const result = await client.query(
      `UPDATE draft_sessions
          SET status = 'paused'
        WHERE id = $1
        RETURNING *`,
      [session.id]
    );
    await notifyLeagueMembers(
      req.params.leagueId,
      'draft_status',
      'Draft Paused',
      `${leagueName} draft has been paused. You will get another notification when it resumes.`,
      { status: 'paused', draft_id: session.id },
      client
    );
    await logDraftActivity(client, req.params.leagueId, req.user.id, 'draft_paused', session.id, {
      status: 'paused',
    });
    await client.query('COMMIT');

    res.json({ draft: result.rows[0] });
  } catch (err) {
    if (beganTransaction) await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/:leagueId/draft/lock
router.post('/lock', verifyToken, async (req, res) => {
  const client = await pool.connect();
  let beganTransaction = false;
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const session = await getOrCreateDraftSession(req.params.leagueId, client);
    const leagueName = await getLeagueName(req.params.leagueId, client);

    await client.query('BEGIN');
    beganTransaction = true;
    const result = await client.query(
      `UPDATE draft_sessions
          SET status = 'completed',
              completed_at = NOW()
        WHERE id = $1
        RETURNING *`,
      [session.id]
    );
    await notifyLeagueMembers(
      req.params.leagueId,
      'draft_status',
      'Draft Locked',
      `${leagueName} draft has been locked and all selections are now final.`,
      { status: 'completed', draft_id: session.id },
      client
    );
    await logDraftActivity(client, req.params.leagueId, req.user.id, 'draft_locked', session.id, {
      status: 'completed',
    });
    await client.query('COMMIT');

    res.json({ draft: result.rows[0] });
  } catch (err) {
    if (beganTransaction) await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/:leagueId/draft/reset
router.post('/reset', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    await client.query('BEGIN');
    const session = await getOrCreateDraftSession(req.params.leagueId, client);

    await client.query(
      `UPDATE draft_sessions
          SET status = 'pending',
              current_round = 1,
              current_pick = 1,
              started_at = NULL,
              completed_at = NULL
        WHERE id = $1`,
      [session.id]
    );
    await client.query(
      `UPDATE draft_order
          SET picked_player_id = NULL,
              picked_at = NULL
        WHERE draft_session_id = $1`,
      [session.id]
    );
    await client.query(
      `DELETE FROM team_picks
        WHERE team_id IN (SELECT id FROM teams WHERE league_id = $1)`,
      [req.params.leagueId]
    );
    await notifyLeagueMembers(
      req.params.leagueId,
      'draft_status',
      'Draft Reset',
      'The draft has been reset by the league admin.',
      { status: 'pending', draft_id: session.id },
      client
    );
    await logDraftActivity(client, req.params.leagueId, req.user.id, 'draft_reset', session.id, {
      status: 'pending',
    });

    await client.query('COMMIT');
    res.json(await buildDraftPayload(req.params.leagueId));
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/:leagueId/draft/randomize-order
router.post('/randomize-order', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const teamsResult = await client.query(
      'SELECT id FROM teams WHERE league_id = $1 ORDER BY RANDOM()',
      [req.params.leagueId]
    );
    const orderedTeamIds = teamsResult.rows.map((row) => row.id);
    const session = await getOrCreateDraftSession(req.params.leagueId, client);

    await client.query('BEGIN');
    await rebuildDraftOrder(client, req.params.leagueId, session.id, orderedTeamIds);
    await notifyLeagueMembers(
      req.params.leagueId,
      'draft_status',
      'Draft Order Updated',
      'The league admin updated the draft order.',
      { status: 'pending', draft_id: session.id },
      client
    );
    await logDraftActivity(client, req.params.leagueId, req.user.id, 'draft_order_randomized', session.id, {
      team_count: orderedTeamIds.length,
    });
    await client.query('COMMIT');

    res.json(await buildDraftPayload(req.params.leagueId));
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// PATCH /api/v1/leagues/:leagueId/draft/order
router.patch('/order', verifyToken, async (req, res) => {
  const { team_ids } = req.body;
  if (!Array.isArray(team_ids) || team_ids.length === 0) {
    return res.status(400).json({ error: 'team_ids is required' });
  }

  const client = await pool.connect();
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const session = await getOrCreateDraftSession(req.params.leagueId, client);

    await client.query('BEGIN');
    await rebuildDraftOrder(client, req.params.leagueId, session.id, team_ids);
    await client.query('COMMIT');

    res.json(await buildDraftPayload(req.params.leagueId));
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

module.exports = router;

const crypto = require('crypto');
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

async function getPendingInvite(leagueId, participantId) {
  const result = await pool.query(
    `SELECT i.*, u.display_name, u.email as user_email
       FROM invitations i
       LEFT JOIN users u ON u.id = i.invited_user_id
      WHERE i.league_id = $1
        AND i.invited_user_id = $2
        AND i.status = 'pending'
      ORDER BY i.created_at DESC
      LIMIT 1`,
    [leagueId, participantId]
  );
  return result.rows[0] || null;
}

async function getInvitationById(leagueId, invitationId) {
  const result = await pool.query(
    `SELECT i.*, u.display_name, u.email as user_email
       FROM invitations i
       LEFT JOIN users u ON u.id = i.invited_user_id
      WHERE i.league_id = $1
        AND i.id = $2`,
    [leagueId, invitationId]
  );
  return result.rows[0] || null;
}

async function createNotification(client, userId, type, title, body, metadata = {}) {
  await client.query(
    `INSERT INTO notifications (user_id, type, title, body, metadata, is_read)
     VALUES ($1, $2, $3, $4, $5::jsonb, FALSE)`,
    [userId, type, title, body, JSON.stringify(metadata)]
  );
}

async function logLeagueActivity(client, leagueId, actorId, action, entityType, entityId, metadata = {}) {
  await client.query(
    `INSERT INTO activity_feed (league_id, actor_id, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [leagueId, actorId || null, action, entityType || null, entityId || null, JSON.stringify(metadata)]
  );
}

async function assignParticipantToTeam(client, leagueId, participantId, teamId) {
  if (!(await membershipTeamColumnsAvailable())) {
    throw new Error('Team assignment is not available until the latest database schema is applied');
  }

  if (!teamId) {
    await client.query(
      `UPDATE league_memberships
          SET team_id = NULL,
              team_role = NULL
        WHERE league_id = $1 AND user_id = $2`,
      [leagueId, participantId]
    );
    return;
  }

  const teamResult = await client.query(
    'SELECT id, owner_id FROM teams WHERE league_id = $1 AND id = $2',
    [leagueId, teamId]
  );
  if (teamResult.rows.length === 0) {
    throw new Error('Team not found');
  }

  const team = teamResult.rows[0];
  const nextTeamRole = String(team.owner_id) === String(participantId) ? 'captain' : 'member';

  await client.query(
    `UPDATE league_memberships
        SET team_id = $1,
            team_role = $2
      WHERE league_id = $3 AND user_id = $4`,
    [teamId, nextTeamRole, leagueId, participantId]
  );
}

async function assignCaptainRole(client, leagueId, participantId) {
  if (!(await membershipTeamColumnsAvailable())) {
    throw new Error('Captain assignment is not available until the latest database schema is applied');
  }

  const membershipResult = await client.query(
    `SELECT team_id
       FROM league_memberships
      WHERE league_id = $1 AND user_id = $2`,
    [leagueId, participantId]
  );
  if (membershipResult.rows.length === 0) {
    throw new Error('Participant not found');
  }

  const teamId = membershipResult.rows[0].team_id;
  if (!teamId) {
    throw new Error('Assign the participant to a team before setting them as captain');
  }

  await client.query(
    `UPDATE league_memberships
        SET team_role = 'member'
      WHERE league_id = $1 AND team_id = $2 AND user_id <> $3`,
    [leagueId, teamId, participantId]
  );

  await client.query(
    `UPDATE league_memberships
        SET team_role = 'captain'
      WHERE league_id = $1 AND user_id = $2`,
    [leagueId, participantId]
  );

  await client.query(
    `UPDATE teams
        SET owner_id = $1
      WHERE league_id = $2 AND id = $3`,
    [participantId, leagueId, teamId]
  );
}

// GET /api/v1/leagues/:leagueId/participants
router.get('/', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const hasTeamColumns = await membershipTeamColumnsAvailable();
    const teamColumnSelect = hasTeamColumns
      ? `lm.team_id,
              lm.team_role,`
      : `NULL::integer as team_id,
              NULL::text as team_role,`;
    const teamJoin = hasTeamColumns ? 'LEFT JOIN teams t ON t.id = lm.team_id' : 'LEFT JOIN teams t ON 1 = 0';

    const result = await pool.query(
      `SELECT lm.id,
              lm.league_id,
              lm.user_id,
              lm.role,
              lm.status,
              lm.player_id,
              ${teamColumnSelect}
              lm.joined_at,
              u.display_name,
              u.email,
              u.username,
              u.major,
              u.university,
              u.year,
              p.id as player_record_id,
              p.valuation,
              p.total_points,
              t.id as team_id,
              t.name as team_name
         FROM league_memberships lm
         JOIN users u ON u.id = lm.user_id
         LEFT JOIN players p ON p.id = lm.player_id
         ${teamJoin}
        WHERE lm.league_id = $1
        ORDER BY lm.role DESC, u.display_name ASC`,
      [req.params.leagueId]
    );

    res.json({ participants: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/participants/invite
router.post('/invite', verifyToken, async (req, res) => {
  const { email, invited_user_id, expires_at } = req.body;
  if (!email && !invited_user_id) {
    return res.status(400).json({ error: 'email or invited_user_id is required' });
  }

  const client = await pool.connect();
  let transactionStarted = false;
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    let targetUserId = invited_user_id || null;
    let inviteEmail = email || null;

    if (targetUserId) {
      const userResult = await client.query('SELECT id, email FROM users WHERE id = $1', [targetUserId]);
      if (userResult.rows.length === 0) return res.status(404).json({ error: 'User not found' });
      inviteEmail = inviteEmail || userResult.rows[0].email;
    }

    if (!inviteEmail) return res.status(400).json({ error: 'Invite email is required' });

    if (!targetUserId) {
      const userResult = await client.query(
        `SELECT id, email, COALESCE(display_name, username, email) AS display_name
           FROM users
          WHERE LOWER(email) = LOWER($1)
          LIMIT 1`,
        [inviteEmail]
      );

      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: 'No account exists with that email address' });
      }

      targetUserId = userResult.rows[0].id;
      inviteEmail = userResult.rows[0].email;
    }

    if (targetUserId) {
      const existingMembership = await client.query(
        'SELECT id FROM league_memberships WHERE league_id = $1 AND user_id = $2',
        [req.params.leagueId, targetUserId]
      );
      if (existingMembership.rows.length > 0) {
        return res.status(409).json({ error: 'User is already a participant in this league' });
      }

      const existingInvite = await client.query(
        `SELECT id
           FROM invitations
          WHERE league_id = $1
            AND invited_user_id = $2
            AND status = 'pending'
          LIMIT 1`,
        [req.params.leagueId, targetUserId]
      );
      if (existingInvite.rows.length > 0) {
        return res.status(409).json({ error: 'A pending invitation already exists for this participant' });
      }
    }

    await client.query('BEGIN');
    transactionStarted = true;

    const result = await client.query(
      `INSERT INTO invitations (league_id, invited_by, invited_user_id, email, invite_code, status, expires_at)
       VALUES ($1, $2, $3, $4, $5, 'pending', $6)
       RETURNING *`,
      [
        req.params.leagueId,
        req.user.id,
        targetUserId,
        inviteEmail,
        crypto.randomBytes(6).toString('hex').toUpperCase(),
        expires_at || null,
      ]
    );

    const leagueResult = await client.query('SELECT name FROM leagues WHERE id = $1', [req.params.leagueId]);
    const leagueName = leagueResult.rows[0]?.name || 'League';

    if (targetUserId) {
      await createNotification(
        client,
        targetUserId,
        'league_invite',
        `Invitation to ${leagueName}`,
        `You have been invited to join ${leagueName}.`,
        { leagueId: Number(req.params.leagueId), invitationId: result.rows[0].id }
      );
    }

    await logLeagueActivity(
      client,
      req.params.leagueId,
      req.user.id,
      'participant_invited',
      'invitation',
      result.rows[0].id,
      { invited_user_id: targetUserId, email: inviteEmail }
    );

    await client.query('COMMIT');
    transactionStarted = false;

    res.status(201).json({ invitation: result.rows[0] });
  } catch (err) {
    if (transactionStarted) {
      await client.query('ROLLBACK');
    }
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An invitation with the same code already exists. Please retry.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/v1/leagues/:leagueId/participants/invitations
router.get('/invitations', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT i.*,
              COALESCE(u.display_name, i.email) AS invited_name,
              u.email AS user_email
         FROM invitations i
         LEFT JOIN users u ON u.id = i.invited_user_id
        WHERE i.league_id = $1
        ORDER BY i.created_at DESC`,
      [req.params.leagueId]
    );

    res.json({ invitations: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/participants/invitations/:invitationId/resend
router.post('/invitations/:invitationId/resend', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const invite = await getInvitationById(req.params.leagueId, req.params.invitationId);
    if (!invite) return res.status(404).json({ error: 'Invitation not found' });

    const result = await pool.query(
      `UPDATE invitations
          SET invite_code = $1,
              status = 'pending',
              created_at = NOW(),
              expires_at = $2
        WHERE id = $3
        RETURNING *`,
      [
        crypto.randomBytes(6).toString('hex').toUpperCase(),
        req.body.expires_at || null,
        invite.id,
      ]
    );

    res.json({ invitation: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/leagues/:leagueId/participants/:participantId
router.get('/:participantId', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    const hasTeamColumns = await membershipTeamColumnsAvailable();
    const teamColumnSelect = hasTeamColumns
      ? `lm.team_id,
              lm.team_role,`
      : `NULL::integer as team_id,
              NULL::text as team_role,`;
    const teamJoin = hasTeamColumns ? 'LEFT JOIN teams t ON t.id = lm.team_id' : 'LEFT JOIN teams t ON 1 = 0';

    const result = await pool.query(
      `SELECT lm.*,
              u.display_name,
              u.email,
              u.username,
              ${teamColumnSelect}
              t.name as team_name
         FROM league_memberships lm
         JOIN users u ON u.id = lm.user_id
         ${teamJoin}
        WHERE lm.league_id = $1 AND lm.user_id = $2`,
      [req.params.leagueId, req.params.participantId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Participant not found' });

    res.json({ participant: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId
router.patch('/:participantId', verifyToken, async (req, res) => {
  const { role, status, team_id } = req.body;
  const client = await pool.connect();

  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE league_memberships
          SET role = COALESCE($1, role),
              status = COALESCE($2, status)
        WHERE league_id = $3 AND user_id = $4
        RETURNING *`,
      [role || null, status || null, req.params.leagueId, req.params.participantId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Participant not found' });

    if (team_id !== undefined) {
      await assignParticipantToTeam(
        client,
        req.params.leagueId,
        req.params.participantId,
        team_id || null
      );
    }

    await client.query('COMMIT');

    res.json({ participant: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// DELETE /api/v1/leagues/:leagueId/participants/:participantId
router.delete('/:participantId', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });
    if (String(req.user.id) === String(req.params.participantId)) {
      return res.status(400).json({ error: 'Admin cannot remove themselves from the league' });
    }

    await client.query('BEGIN');

    const membershipResult = await client.query(
      `SELECT player_id
         FROM league_memberships
        WHERE league_id = $1 AND user_id = $2`,
      [req.params.leagueId, req.params.participantId]
    );
    if (membershipResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Participant not found' });
    }

    await client.query(
      'DELETE FROM teams WHERE league_id = $1 AND owner_id = $2',
      [req.params.leagueId, req.params.participantId]
    );
    await client.query(
      'DELETE FROM league_memberships WHERE league_id = $1 AND user_id = $2',
      [req.params.leagueId, req.params.participantId]
    );

    if (membershipResult.rows[0].player_id) {
      await client.query('DELETE FROM players WHERE id = $1', [membershipResult.rows[0].player_id]);
    }

    await logLeagueActivity(
      client,
      req.params.leagueId,
      req.user.id,
      'participant_removed',
      'membership',
      req.params.participantId,
      { participant_id: req.params.participantId }
    );

    await client.query('COMMIT');
    res.json({ message: 'Participant removed' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId/status
router.patch('/:participantId/status', verifyToken, async (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'status is required' });

  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `UPDATE league_memberships
          SET status = $1
        WHERE league_id = $2 AND user_id = $3
        RETURNING *`,
      [status, req.params.leagueId, req.params.participantId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Participant not found' });

    res.json({ participant: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId/role
router.patch('/:participantId/role', verifyToken, async (req, res) => {
  const { role } = req.body;
  if (!role) return res.status(400).json({ error: 'role is required' });

  const client = await pool.connect();
  try {
    if (!(await membershipTeamColumnsAvailable())) {
      return res.status(400).json({ error: 'Team roles are not available until the latest database schema is applied' });
    }

    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });
    if (String(req.params.participantId) === String(req.user.id)) {
      return res.status(400).json({ error: 'League admin role cannot be reassigned' });
    }

    await client.query('BEGIN');

    if (role === 'captain') {
      await assignCaptainRole(client, req.params.leagueId, req.params.participantId);
    } else if (role === 'member') {
      await client.query(
        `UPDATE league_memberships
            SET team_role = 'member'
          WHERE league_id = $1 AND user_id = $2`,
        [req.params.leagueId, req.params.participantId]
      );
    } else {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Participants can only be members or captains' });
    }

    const result = await client.query(
      `SELECT *
         FROM league_memberships
        WHERE league_id = $1 AND user_id = $2`,
      [req.params.leagueId, req.params.participantId]
    );
    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Participant not found' });
    }

    await client.query('COMMIT');

    res.json({ participant: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Server error' });
  } finally {
    client.release();
  }
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId/team
router.patch('/:participantId/team', verifyToken, async (req, res) => {
  const { team_id } = req.body;
  if (team_id === undefined) return res.status(400).json({ error: 'team_id is required' });

  const client = await pool.connect();
  try {
    if (!(await membershipTeamColumnsAvailable())) {
      return res.status(400).json({ error: 'Team assignment is not available until the latest database schema is applied' });
    }

    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    await client.query('BEGIN');
    await assignParticipantToTeam(client, req.params.leagueId, req.params.participantId, team_id || null);
    const membershipResult = await client.query(
      `SELECT *
         FROM league_memberships
        WHERE league_id = $1 AND user_id = $2`,
      [req.params.leagueId, req.params.participantId]
    );
    await client.query('COMMIT');

    res.json({ participant: membershipResult.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/v1/leagues/:leagueId/participants/:participantId/resend-invite
router.post('/:participantId/resend-invite', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const invite = await getPendingInvite(req.params.leagueId, req.params.participantId);
    if (!invite) return res.status(404).json({ error: 'Pending invitation not found' });

    const result = await pool.query(
      `UPDATE invitations
          SET invite_code = $1,
              created_at = NOW(),
              expires_at = $2
        WHERE id = $3
        RETURNING *`,
      [
        crypto.randomBytes(6).toString('hex').toUpperCase(),
        req.body.expires_at || null,
        invite.id,
      ]
    );

    res.json({ invitation: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/participants/:participantId/remove
router.post('/:participantId/remove', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    await pool.query(
      'DELETE FROM league_memberships WHERE league_id = $1 AND user_id = $2',
      [req.params.leagueId, req.params.participantId]
    );

    res.json({ message: 'Participant removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

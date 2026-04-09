const crypto = require('crypto');
const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';
const PASSWORD_RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 8;
const GENERIC_PASSWORD_RESET_MESSAGE =
  'If an account exists for that email, a reset link has been generated.';
const USER_PROFILE_SELECT = `
  SELECT
    u.id,
    u.username,
    u.email,
    u.role,
    u.display_name,
    u.avatar_url,
    u.major,
    u.university,
    u.year,
    u.bio,
    (COALESCE(up.email_notifications, TRUE) OR COALESCE(up.push_notifications, TRUE)) AS notifications_enabled,
    COALESCE(up.profile_private, FALSE) AS profile_private,
    COALESCE(up.show_gpa_on_profile, TRUE) AS show_gpa_on_profile,
    COALESCE(up.allow_league_invitations, TRUE) AS allow_league_invitations,
    u.selected_mode,
    u.created_at
  FROM users u
  LEFT JOIN user_preferences up ON up.user_id = u.id
`;

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizeIdentifier(identifier) {
  return String(identifier || '').trim().toLowerCase();
}

function validatePassword(password) {
  return typeof password === 'string' && password.trim().length >= MIN_PASSWORD_LENGTH;
}

function normalizeSelectedMode(selectedMode) {
  return selectedMode === 'admin' ? 'admin' : 'participant';
}

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return process.env.JWT_SECRET;
}

async function getUserCourses(userId, db = pool) {
  const result = await db.query(
    `SELECT course_name
     FROM user_courses
     WHERE user_id = $1
     ORDER BY created_at ASC, id ASC`,
    [userId],
  );

  return result.rows.map((row) => row.course_name);
}

function toUserPayload(user, courses = []) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    display_name: user.display_name,
    avatar_url: user.avatar_url,
    major: user.major,
    university: user.university,
    year: user.year,
    bio: user.bio,
    notifications_enabled: user.notifications_enabled,
    profile_private: user.profile_private,
    show_gpa_on_profile: user.show_gpa_on_profile,
    allow_league_invitations: user.allow_league_invitations,
    selected_mode: user.selected_mode,
    courses,
    created_at: user.created_at,
  };
}

async function getUserById(userId, db = pool) {
  const result = await db.query(`${USER_PROFILE_SELECT} WHERE id = $1`, [userId]);
  return result.rows[0] || null;
}

function buildAccessToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, type: 'access' },
    getJwtSecret(),
    { expiresIn: ACCESS_TOKEN_TTL },
  );
}

function buildRefreshToken(userId) {
  return jwt.sign(
    { id: userId, type: 'refresh' },
    getJwtSecret(),
    { expiresIn: REFRESH_TOKEN_TTL },
  );
}

async function createSessionForUser(userId, db = pool) {
  const user = await getUserById(userId, db);
  if (!user) {
    throw new Error('User not found');
  }

  const courses = await getUserCourses(user.id, db);

  const token = buildAccessToken(user);
  const refreshToken = buildRefreshToken(user.id);

  await db.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [user.id, refreshToken],
  );

  return {
    token,
    refreshToken,
    user: toUserPayload(user, courses),
    needsParticipantOnboarding: user.selected_mode === 'participant' && courses.length === 0,
  };
}

async function revokeRefreshTokensForUser(userId, db = pool) {
  await db.query(
    'UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = $1 AND revoked = FALSE',
    [userId],
  );
}

async function passwordMatches(userRecord, password) {
  if (!userRecord || typeof userRecord.password_hash !== 'string') {
    return false;
  }

  return bcrypt.compare(String(password || ''), userRecord.password_hash);
}

async function findUserForLogin(identifier, db = pool) {
  const normalizedIdentifier = normalizeIdentifier(identifier);
  const result = await db.query(
    `SELECT *
     FROM users
     WHERE LOWER(email) = $1 OR LOWER(username) = $1
     ORDER BY id ASC
     LIMIT 1`,
    [normalizedIdentifier],
  );

  return result.rows[0] || null;
}

router.post('/register', async (req, res) => {
  const username = String(req.body?.username || '').trim();
  const email = normalizeEmail(req.body?.email);
  const password = String(req.body?.password || '');
  const displayName = String(req.body?.displayName || '').trim();
  const major = String(req.body?.major || '').trim().slice(0, 100);
  const requestedRole = req.body?.role === 'league_admin' ? 'league_admin' : 'student';
  const selectedMode = normalizeSelectedMode(req.body?.selectedMode);

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required' });
  }

  if (!validatePassword(password)) {
    return res.status(400).json({
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existingUser = await client.query(
      `SELECT id
       FROM users
       WHERE LOWER(email) = $1 OR LOWER(username) = $2
       LIMIT 1`,
      [email, username.toLowerCase()],
    );

    if (existingUser.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Email or username is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await client.query(
      `INSERT INTO users (username, email, password_hash, role, display_name, major, selected_mode)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [
        username,
        email,
        passwordHash,
        requestedRole,
        displayName || null,
        major || null,
        selectedMode,
      ],
    );

    await client.query(
      `INSERT INTO user_preferences (user_id)
       VALUES ($1)
       ON CONFLICT (user_id) DO NOTHING`,
      [createdUser.rows[0].id],
    );

    const session = await createSessionForUser(createdUser.rows[0].id, client);

    await client.query('COMMIT');
    return res.status(201).json(session);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

router.post('/login', async (req, res) => {
  const identifier = req.body?.identifier || req.body?.email || req.body?.username;
  const password = String(req.body?.password || '');
  const selectedMode = req.body?.selectedMode;

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username or email and password are required' });
  }

  try {
    const user = await findUserForLogin(identifier);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await passwordMatches(user, password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (selectedMode === 'participant' || selectedMode === 'admin') {
      await pool.query('UPDATE users SET selected_mode = $1 WHERE id = $2', [
        normalizeSelectedMode(selectedMode),
        user.id,
      ]);
    }

    const session = await createSessionForUser(user.id);
    return res.json(session);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/logout', verifyToken, async (req, res) => {
  const refreshToken = String(req.body?.refreshToken || '').trim();

  try {
    if (refreshToken) {
      await pool.query('UPDATE refresh_tokens SET revoked = TRUE WHERE token = $1', [refreshToken]);
    } else {
      await revokeRefreshTokensForUser(req.user.id);
    }

    return res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/refresh', async (req, res) => {
  const refreshToken = String(req.body?.refreshToken || '').trim();

  if (!refreshToken) {
    return res.status(400).json({ error: 'Refresh token is required' });
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(refreshToken, getJwtSecret());
    if (decodedToken?.type && decodedToken.type !== 'refresh') {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
  } catch {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const storedToken = await client.query(
      `SELECT user_id, revoked, expires_at
       FROM refresh_tokens
       WHERE token = $1
       FOR UPDATE`,
      [refreshToken],
    );

    if (storedToken.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(401).json({ error: 'Refresh token is not recognized' });
    }

    const tokenRecord = storedToken.rows[0];
    if (tokenRecord.revoked || new Date(tokenRecord.expires_at) <= new Date()) {
      await client.query('ROLLBACK');
      return res.status(401).json({ error: 'Refresh token is expired or revoked' });
    }

    await client.query('UPDATE refresh_tokens SET revoked = TRUE WHERE token = $1', [refreshToken]);
    const session = await createSessionForUser(tokenRecord.user_id, client);

    await client.query('COMMIT');
    return res.json(session);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const courses = await getUserCourses(user.id);
    return res.json({
      user: toUserPayload(user, courses),
      needsParticipantOnboarding: user.selected_mode === 'participant' && courses.length === 0,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/forgot-password', async (req, res) => {
  const email = normalizeEmail(req.body?.email);

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const userResult = await pool.query(
      'SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [email],
    );

    if (userResult.rows.length === 0) {
      return res.json({ message: GENERIC_PASSWORD_RESET_MESSAGE });
    }

    const userId = userResult.rows[0].id;
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS);

    await pool.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1 AND used = FALSE',
      [userId],
    );
    await pool.query(
      'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [userId, resetToken, expiresAt.toISOString()],
    );

    const payload = { message: GENERIC_PASSWORD_RESET_MESSAGE };
    if (process.env.NODE_ENV !== 'production') {
      return res.json({
        ...payload,
        resetToken,
        expiresAt: expiresAt.toISOString(),
      });
    }

    return res.json(payload);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/reset-password', async (req, res) => {
  const resetToken = String(req.body?.token || '').trim();
  const nextPassword = String(req.body?.password || req.body?.newPassword || '');

  if (!resetToken || !nextPassword) {
    return res.status(400).json({ error: 'Reset token and new password are required' });
  }

  if (!validatePassword(nextPassword)) {
    return res.status(400).json({
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const resetRecordResult = await client.query(
      `SELECT token, user_id, used, expires_at
       FROM password_reset_tokens
       WHERE token = $1
       FOR UPDATE`,
      [resetToken],
    );

    if (resetRecordResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Reset token is invalid' });
    }

    const resetRecord = resetRecordResult.rows[0];
    if (resetRecord.used || new Date(resetRecord.expires_at) <= new Date()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Reset token has expired' });
    }

    const passwordHash = await bcrypt.hash(nextPassword, 10);

    await client.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
      passwordHash,
      resetRecord.user_id,
    ]);
    await client.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1 AND used = FALSE',
      [resetRecord.user_id],
    );
    await revokeRefreshTokensForUser(resetRecord.user_id, client);

    await client.query('COMMIT');
    return res.json({ message: 'Password reset successful' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

router.patch('/change-password', verifyToken, async (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || req.body?.password || '');

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  if (!validatePassword(newPassword)) {
    return res.status(400).json({
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({ error: 'New password must be different from the current password' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      'SELECT id, email, password_hash FROM users WHERE id = $1 FOR UPDATE',
      [req.user.id],
    );

    if (userResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];
    const validPassword = await passwordMatches(user, currentPassword);
    if (!validPassword) {
      await client.query('ROLLBACK');
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await client.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
      passwordHash,
      req.user.id,
    ]);
    await revokeRefreshTokensForUser(req.user.id, client);

    await client.query('COMMIT');
    return res.json({ message: 'Password changed successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

module.exports = router;

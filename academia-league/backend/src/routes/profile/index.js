const router = require('express').Router();
const multer = require('multer');

const pool = require('../../db');
const { normalizeAndValidateCourseList } = require('../../lib/course-catalog');
const { verifyToken } = require('../../middleware/auth');

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      cb(new Error('Avatar must be an image file'));
      return;
    }

    cb(null, true);
  },
});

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
    u.profile_private,
    u.show_gpa_on_profile,
    u.allow_league_invitations,
    u.selected_mode,
    u.created_at
  FROM users u
  LEFT JOIN user_preferences up ON up.user_id = u.id
`;

function normalizeSelectedMode(selectedMode) {
  return selectedMode === 'admin' ? 'admin' : 'participant';
}

function formatInvalidCourseMessage(invalidCourses) {
  if (invalidCourses.length === 0) {
    return 'Courses must be selected from the University of Calgary catalog';
  }

  const preview = invalidCourses.slice(0, 3).join(', ');
  return `Courses must be selected from the University of Calgary catalog. Invalid: ${preview}`;
}

async function getUserById(userId, db = pool) {
  const result = await db.query(`${USER_PROFILE_SELECT} WHERE u.id = $1`, [userId]);
  return result.rows[0] || null;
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

async function ensureUserPreferencesRow(userId, db = pool) {
  await db.query(
    `INSERT INTO user_preferences (user_id)
     VALUES ($1)
     ON CONFLICT (user_id) DO NOTHING`,
    [userId],
  );
}

async function sharesActiveLeague(viewerId, targetUserId, db = pool) {
  const result = await db.query(
    `SELECT 1
       FROM league_memberships viewer_membership
       JOIN league_memberships target_membership
         ON target_membership.league_id = viewer_membership.league_id
      WHERE viewer_membership.user_id = $1
        AND target_membership.user_id = $2
        AND viewer_membership.status = 'active'
        AND target_membership.status = 'active'
      LIMIT 1`,
    [viewerId, targetUserId]
  );

  return result.rows.length > 0;
}

function toUserPayload(user, courses) {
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

async function buildProfileResponse(userId, db = pool) {
  const user = await getUserById(userId, db);
  if (!user) {
    return null;
  }

  const courses = await getUserCourses(userId, db);

  return {
    user: toUserPayload(user, courses),
    selectedMode: user.selected_mode,
    courses,
    needsParticipantOnboarding: user.selected_mode === 'participant' && courses.length === 0,
  };
}

// GET /api/v1/users/me
// GET /api/v1/profiles/me
router.get('/me', verifyToken, async (req, res) => {
  try {
    await ensureUserPreferencesRow(req.user.id);
    const payload = await buildProfileResponse(req.user.id);
    if (!payload) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json(payload);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/users/me/mode
// PATCH /api/v1/profiles/me/mode
router.patch('/me/mode', verifyToken, async (req, res) => {
  const selectedMode = req.body?.selectedMode;

  if (selectedMode !== 'participant' && selectedMode !== 'admin') {
    return res.status(400).json({ error: 'selectedMode must be participant or admin' });
  }

  try {
    const result = await pool.query(
      `UPDATE users
          SET selected_mode = $1,
              role = $2
        WHERE id = $3
        RETURNING id`,
      [
        normalizeSelectedMode(selectedMode),
        selectedMode === 'admin' ? 'league_admin' : 'student',
        req.user.id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const payload = await buildProfileResponse(req.user.id);
    return res.json(payload);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/users/me/courses
// GET /api/v1/profiles/me/courses
router.get('/me/courses', verifyToken, async (req, res) => {
  try {
    await ensureUserPreferencesRow(req.user.id);
    const payload = await buildProfileResponse(req.user.id);
    if (!payload) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      selectedMode: payload.selectedMode,
      courses: payload.courses,
      needsParticipantOnboarding: payload.needsParticipantOnboarding,
      user: payload.user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/v1/users/me/courses
// PUT /api/v1/profiles/me/courses
router.put('/me/courses', verifyToken, async (req, res) => {
  const { courses, invalidCourses } = normalizeAndValidateCourseList(req.body?.courses);
  const major =
    req.body?.major !== undefined ? String(req.body.major || '').trim().slice(0, 100) : undefined;

  if (invalidCourses.length > 0) {
    return res.status(400).json({ error: formatInvalidCourseMessage(invalidCourses) });
  }

  if (courses.length === 0) {
    return res.status(400).json({ error: 'At least one course is required' });
  }

  if (major !== undefined && !major) {
    return res.status(400).json({ error: 'Major is required when provided' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userResult = await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [req.user.id]);
    if (userResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'User not found' });
    }

    await client.query('DELETE FROM user_courses WHERE user_id = $1', [req.user.id]);

    for (const courseName of courses) {
      await client.query(
        `INSERT INTO user_courses (user_id, course_name)
         VALUES ($1, $2)`,
        [req.user.id, courseName],
      );
    }

    await client.query(
      `UPDATE users
          SET selected_mode = 'participant',
              major = COALESCE($2, major)
        WHERE id = $1`,
      [req.user.id, major || null],
    );

    const payload = await buildProfileResponse(req.user.id, client);
    await client.query('COMMIT');
    return res.json(payload);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// PATCH /api/v1/users/me
// PATCH /api/v1/profiles/me
router.patch('/me', verifyToken, async (req, res) => {
  const username =
    req.body?.username !== undefined ? String(req.body.username || '').trim() : undefined;
  const email =
    req.body?.email !== undefined ? String(req.body.email || '').trim().toLowerCase() : undefined;
  const displayName =
    req.body?.displayName !== undefined ? String(req.body.displayName || '').trim() : undefined;
  const major =
    req.body?.major !== undefined ? String(req.body.major || '').trim() : undefined;
  const university =
    req.body?.university !== undefined ? String(req.body.university || '').trim() : undefined;
  const bio =
    req.body?.bio !== undefined ? String(req.body.bio || '').trim() : undefined;
  const notificationsEnabled =
    req.body?.notificationsEnabled !== undefined
      ? Boolean(req.body.notificationsEnabled)
      : undefined;
  const profilePrivate =
    req.body?.profilePrivate !== undefined ? Boolean(req.body.profilePrivate) : undefined;
  const showGpaOnProfile =
    req.body?.showGpaOnProfile !== undefined ? Boolean(req.body.showGpaOnProfile) : undefined;
  const allowLeagueInvitations =
    req.body?.allowLeagueInvitations !== undefined
      ? Boolean(req.body.allowLeagueInvitations)
      : undefined;

  if (username !== undefined && !username) {
    return res.status(400).json({ error: 'Username cannot be empty' });
  }

  if (email !== undefined && !email) {
    return res.status(400).json({ error: 'Email cannot be empty' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const currentUserResult = await client.query(
      'SELECT id, username, email FROM users WHERE id = $1 FOR UPDATE',
      [req.user.id],
    );

    if (currentUserResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'User not found' });
    }

    if (username !== undefined || email !== undefined) {
      const conflictResult = await client.query(
        `SELECT id
         FROM users
         WHERE id <> $1
           AND (
             ($2::text IS NOT NULL AND LOWER(username) = LOWER($2::text))
             OR ($3::text IS NOT NULL AND LOWER(email) = LOWER($3::text))
           )
         LIMIT 1`,
        [req.user.id, username || null, email || null],
      );

      if (conflictResult.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'Email or username is already in use' });
      }
    }

    await ensureUserPreferencesRow(req.user.id, client);

    await client.query(
      `UPDATE users
          SET username = COALESCE($1, username),
              email = COALESCE($2, email),
              display_name = COALESCE($3, display_name),
              major = COALESCE($4, major),
              university = COALESCE($5, university),
              bio = COALESCE($6, bio),
              profile_private = COALESCE($7, profile_private),
              show_gpa_on_profile = COALESCE($8, show_gpa_on_profile),
              allow_league_invitations = COALESCE($9, allow_league_invitations)
        WHERE id = $10`,
      [
        username || null,
        email || null,
        displayName === undefined ? null : displayName || null,
        major === undefined ? null : major || null,
        university === undefined ? null : university || null,
        bio === undefined ? null : bio || null,
        profilePrivate === undefined ? null : profilePrivate,
        showGpaOnProfile === undefined ? null : showGpaOnProfile,
        allowLeagueInvitations === undefined ? null : allowLeagueInvitations,
        req.user.id,
      ],
    );

    await client.query(
      `UPDATE user_preferences
          SET email_notifications = COALESCE($1, email_notifications),
              push_notifications = COALESCE($2, push_notifications),
              updated_at = NOW()
        WHERE user_id = $3`,
      [
        notificationsEnabled === undefined ? null : notificationsEnabled,
        notificationsEnabled === undefined ? null : notificationsEnabled,
        req.user.id,
      ],
    );

    const payload = await buildProfileResponse(req.user.id, client);
    await client.query('COMMIT');
    return res.json(payload);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// DELETE /api/v1/users/me
router.delete('/me', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/profiles/me/avatar
router.post('/me/avatar', verifyToken, (req, res) => {
  avatarUpload.single('avatar')(req, res, async (uploadError) => {
    if (uploadError) {
      return res.status(400).json({
        error:
          uploadError instanceof Error
            ? uploadError.message
            : 'Could not upload avatar',
      });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'Avatar file is required' });
    }

    try {
      const avatarDataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

      const result = await pool.query(
        `UPDATE users
            SET avatar_url = $1
          WHERE id = $2
          RETURNING id`,
        [avatarDataUrl, req.user.id],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const payload = await buildProfileResponse(req.user.id);
      return res.json(payload);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Server error' });
    }
  });
});

// DELETE /api/v1/profiles/me/avatar
router.delete('/me/avatar', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE users
          SET avatar_url = NULL
        WHERE id = $1
        RETURNING id`,
      [req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const payload = await buildProfileResponse(req.user.id);
    return res.json(payload);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/users/:userId
// GET /api/v1/profiles/:userId
router.get('/:userId', verifyToken, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const user = await getUserById(targetUserId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const canView =
      String(req.user.id) === String(targetUserId) ||
      !user.profile_private ||
      await sharesActiveLeague(req.user.id, targetUserId);

    if (!canView) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const courses = await getUserCourses(targetUserId);

    return res.json({
      user: toUserPayload(user, courses),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/users/me/preferences
router.get('/me/preferences', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/users/me/preferences
router.patch('/me/preferences', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

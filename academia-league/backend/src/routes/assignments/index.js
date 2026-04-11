const router = require('express').Router({ mergeParams: true });

const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

async function getActiveLeagueMembership(leagueId, userId) {
  const result = await pool.query(
    `SELECT *
       FROM league_memberships
      WHERE league_id = $1
        AND user_id = $2
        AND status = 'active'`,
    [leagueId, userId]
  );

  return result.rows[0] || null;
}

async function requireAdminAccess(leagueId, userId) {
  const membership = await getActiveLeagueMembership(leagueId, userId);
  return membership && membership.role === 'admin' ? membership : null;
}

function normalizeDateInput(value) {
  if (value == null) {
    return null;
  }

  const rawValue = String(value).trim();
  if (!rawValue) {
    return null;
  }

  const parsed = new Date(rawValue);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString().slice(0, 10);
}

function mapAssignmentRow(row) {
  return {
    id: String(row.id),
    leagueId: String(row.league_id),
    name: String(row.name ?? ''),
    course:
      typeof row.course_tag === 'string'
        ? row.course_tag
        : typeof row.course === 'string'
          ? row.course
          : null,
    component: String(row.component ?? ''),
    maxScore: Number(row.max_score ?? 100),
    weight: Number(row.weight ?? 1),
    dueDate: row.due_date ? String(row.due_date).slice(0, 10) : null,
    createdBy: String(row.created_by ?? ''),
    createdAt: String(row.created_at ?? ''),
  };
}

// GET /api/v1/leagues/:leagueId/assignments
router.get('/', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT *
         FROM assignments
        WHERE league_id = $1
        ORDER BY due_date ASC NULLS LAST, created_at DESC, id DESC`,
      [req.params.leagueId]
    );

    res.json({ assignments: result.rows.map(mapAssignmentRow) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/assignments
router.post('/', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const name = String(req.body?.name ?? '').trim();
    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const course = String(req.body?.course ?? req.body?.courseTag ?? '').trim() || null;
    const component = String(req.body?.component ?? 'grading_item').trim() || 'grading_item';
    const maxScore = Number(req.body?.maxScore ?? req.body?.max_score ?? 100);
    const weight = Number(req.body?.weight ?? 1);
    const dueDate = normalizeDateInput(req.body?.dueDate ?? req.body?.due_date);

    if (!Number.isFinite(maxScore) || maxScore <= 0) {
      return res.status(400).json({ error: 'maxScore must be a positive number' });
    }

    if (!Number.isFinite(weight) || weight <= 0) {
      return res.status(400).json({ error: 'weight must be a positive number' });
    }

    const result = await pool.query(
      `INSERT INTO assignments (
          league_id,
          name,
          course_tag,
          component,
          max_score,
          weight,
          due_date,
          created_by
        )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        req.params.leagueId,
        name,
        course,
        component,
        maxScore,
        weight,
        dueDate,
        req.user.id,
      ]
    );

    res.status(201).json({ assignment: mapAssignmentRow(result.rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/v1/leagues/:leagueId/assignments/:assignmentId
router.delete('/:assignmentId', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `DELETE FROM assignments
        WHERE id = $1
          AND league_id = $2
      RETURNING id`,
      [req.params.assignmentId, req.params.leagueId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    res.json({ message: 'Assignment deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

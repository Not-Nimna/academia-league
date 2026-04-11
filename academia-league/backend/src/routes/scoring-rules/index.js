const router = require('express').Router({ mergeParams: true });

const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

const DEFAULT_POINTS_PER_GRADE = {
  'A+': 10,
  A: 10,
  'A-': 5,
  'B+': 5,
  B: 0,
  'B-': -5,
  'C+': -5,
  C: -10,
  'C-': -10,
  D: -15,
  F: -20,
};

function normalizePointsPerGrade(rawPointsPerGrade) {
  if (!rawPointsPerGrade || typeof rawPointsPerGrade !== 'object') {
    return DEFAULT_POINTS_PER_GRADE;
  }

  return Object.fromEntries(
    Object.entries(DEFAULT_POINTS_PER_GRADE).map(([grade, fallback]) => {
      const value = Number(rawPointsPerGrade[grade]);
      return [grade, Number.isFinite(value) ? value : fallback];
    })
  );
}

function normalizeLeagueMultiplier(rawWeight) {
  const parsed = Number(rawWeight);
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(5, Math.max(0.5, Math.round(parsed * 2) / 2));
}

function normalizeAssessmentWeight(rawWeight) {
  const parsed = Number(rawWeight);
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(100, Math.max(0, Math.round(parsed)));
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

async function getRulesPayload(leagueId) {
  const [rulesResult, categoriesResult, bonusRulesResult] = await Promise.all([
    pool.query('SELECT * FROM scoring_rules WHERE league_id = $1', [leagueId]),
    pool.query(
      'SELECT * FROM scoring_categories WHERE league_id = $1 ORDER BY created_at ASC, id ASC',
      [leagueId]
    ),
    pool.query(
      'SELECT * FROM bonus_rules WHERE league_id = $1 ORDER BY created_at ASC, id ASC',
      [leagueId]
    ),
  ]);

  return {
    scoring_rule: rulesResult.rows[0] || null,
    categories: categoriesResult.rows,
    bonus_rules: bonusRulesResult.rows,
  };
}

// GET /api/v1/leagues/:leagueId/scoring-rules
router.get('/', verifyToken, async (req, res) => {
  try {
    const membership = await getMembership(req.params.leagueId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Forbidden' });

    res.json(await getRulesPayload(req.params.leagueId));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/v1/leagues/:leagueId/scoring-rules
router.put('/', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const { points_per_grade, categories, bonus_rules } = req.body;

    await client.query('BEGIN');

    if (points_per_grade) {
      await client.query(
        `INSERT INTO scoring_rules (league_id, points_per_grade)
         VALUES ($1, $2)
         ON CONFLICT (league_id)
         DO UPDATE SET points_per_grade = EXCLUDED.points_per_grade, updated_at = NOW()`,
        [req.params.leagueId, normalizePointsPerGrade(points_per_grade)]
      );
    }

    if (Array.isArray(categories)) {
      await client.query('DELETE FROM scoring_categories WHERE league_id = $1', [req.params.leagueId]);
      for (const category of categories) {
        await client.query(
          `INSERT INTO scoring_categories (league_id, name, component, weight)
           VALUES ($1, $2, $3, $4)`,
          [
            req.params.leagueId,
            category.name,
            category.component,
            category.component === 'league_multiplier'
              ? normalizeLeagueMultiplier(category.weight)
              : normalizeAssessmentWeight(category.weight),
          ]
        );
      }
    }

    if (Array.isArray(bonus_rules)) {
      await client.query('DELETE FROM bonus_rules WHERE league_id = $1', [req.params.leagueId]);
      for (const rule of bonus_rules) {
        await client.query(
          `INSERT INTO bonus_rules (league_id, name, rule_type, config, active)
           VALUES ($1, $2, $3, $4, $5)`,
          [req.params.leagueId, rule.name, rule.rule_type, rule.config || {}, rule.active ?? true]
        );
      }
    }

    await client.query('COMMIT');
    res.json(await getRulesPayload(req.params.leagueId));
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// PATCH /api/v1/leagues/:leagueId/scoring-rules
router.patch('/', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const { points_per_grade } = req.body;
    if (!points_per_grade) {
      return res.status(400).json({ error: 'points_per_grade is required' });
    }

    await pool.query(
      `INSERT INTO scoring_rules (league_id, points_per_grade)
       VALUES ($1, $2)
       ON CONFLICT (league_id)
       DO UPDATE SET points_per_grade = scoring_rules.points_per_grade || EXCLUDED.points_per_grade, updated_at = NOW()`,
      [req.params.leagueId, normalizePointsPerGrade(points_per_grade)]
    );

    res.json(await getRulesPayload(req.params.leagueId));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/scoring-rules/categories
router.post('/categories', verifyToken, async (req, res) => {
  const { name, component, weight } = req.body;
  if (!name || !component || weight === undefined) {
    return res.status(400).json({ error: 'name, component, and weight are required' });
  }

  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `INSERT INTO scoring_categories (league_id, name, component, weight)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.params.leagueId, name, component, normalizeAssessmentWeight(weight)]
    );

    res.status(201).json({ category: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId/scoring-rules/categories/:categoryId
router.patch('/categories/:categoryId', verifyToken, async (req, res) => {
  const { name, component, weight } = req.body;

  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `UPDATE scoring_categories
          SET name = COALESCE($1, name),
              component = COALESCE($2, component),
              weight = COALESCE($3, weight)
        WHERE league_id = $4 AND id = $5
        RETURNING *`,
      [name || null, component || null, normalizeAssessmentWeight(weight ?? 0), req.params.leagueId, req.params.categoryId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Category not found' });

    res.json({ category: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/v1/leagues/:leagueId/scoring-rules/categories/:categoryId
router.delete('/categories/:categoryId', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      'DELETE FROM scoring_categories WHERE league_id = $1 AND id = $2 RETURNING id',
      [req.params.leagueId, req.params.categoryId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Category not found' });

    res.json({ message: 'Category deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/v1/leagues/:leagueId/scoring-rules/bonus-rules
router.post('/bonus-rules', verifyToken, async (req, res) => {
  const { name, rule_type, config, active } = req.body;
  if (!name || !rule_type) {
    return res.status(400).json({ error: 'name and rule_type are required' });
  }

  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `INSERT INTO bonus_rules (league_id, name, rule_type, config, active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.params.leagueId, name, rule_type, config || {}, active ?? true]
    );

    res.status(201).json({ bonus_rule: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/leagues/:leagueId/scoring-rules/bonus-rules/:bonusRuleId
router.patch('/bonus-rules/:bonusRuleId', verifyToken, async (req, res) => {
  const { name, rule_type, config, active } = req.body;

  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `UPDATE bonus_rules
          SET name = COALESCE($1, name),
              rule_type = COALESCE($2, rule_type),
              config = COALESCE($3, config),
              active = COALESCE($4, active)
        WHERE league_id = $5 AND id = $6
        RETURNING *`,
      [name || null, rule_type || null, config || null, active ?? null, req.params.leagueId, req.params.bonusRuleId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Bonus rule not found' });

    res.json({ bonus_rule: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/v1/leagues/:leagueId/scoring-rules/bonus-rules/:bonusRuleId
router.delete('/bonus-rules/:bonusRuleId', verifyToken, async (req, res) => {
  try {
    const adminMembership = await requireAdminAccess(req.params.leagueId, req.user.id);
    if (!adminMembership) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      'DELETE FROM bonus_rules WHERE league_id = $1 AND id = $2 RETURNING id',
      [req.params.leagueId, req.params.bonusRuleId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Bonus rule not found' });

    res.json({ message: 'Bonus rule deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/leagues/:leagueId/scoring-rules
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PUT /api/v1/leagues/:leagueId/scoring-rules
router.put('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/scoring-rules
router.patch('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/scoring-rules/categories
router.post('/categories', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/scoring-rules/categories/:categoryId
router.patch('/categories/:categoryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/leagues/:leagueId/scoring-rules/categories/:categoryId
router.delete('/categories/:categoryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/scoring-rules/bonus-rules
router.post('/bonus-rules', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/scoring-rules/bonus-rules/:bonusRuleId
router.patch('/bonus-rules/:bonusRuleId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/leagues/:leagueId/scoring-rules/bonus-rules/:bonusRuleId
router.delete('/bonus-rules/:bonusRuleId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

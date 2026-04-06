const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/leagues/:leagueId/draft
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/draft
router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/draft
router.patch('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/leagues/:leagueId/draft
router.delete('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/draft/settings
router.patch('/settings', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/draft/start
router.post('/start', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/draft/pause
router.post('/pause', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/draft/lock
router.post('/lock', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/draft/reset
router.post('/reset', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/draft/randomize-order
router.post('/randomize-order', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/draft/order
router.patch('/order', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

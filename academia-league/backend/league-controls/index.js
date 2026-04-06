const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../middleware/auth');

// POST /api/v1/leagues/:leagueId/lock
router.post('/lock', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/unlock
router.post('/unlock', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/archive
router.post('/archive', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/reset
router.post('/reset', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/leagues/:leagueId/permanent
router.delete('/permanent', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/leagues/:leagueId/export
router.get('/export', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

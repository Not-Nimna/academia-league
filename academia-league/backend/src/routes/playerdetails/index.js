const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../../middleware/auth');

// GET /api/v1/teams/:teamId/players/:playerId
router.get('/:playerId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/players/:playerId/recent-changes
router.get('/:playerId/recent-changes', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/players/:playerId/assessments
router.get('/:playerId/assessments', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/teams/:teamId/players/:playerId/nudge
router.post('/:playerId/nudge', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

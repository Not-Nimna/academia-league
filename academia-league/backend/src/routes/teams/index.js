const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../../middleware/auth');

// GET /api/v1/leagues/:leagueId/teams
// POST /api/v1/leagues/:leagueId/teams
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId
router.get('/:teamId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/teams/:teamId
router.patch('/:teamId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/teams/:teamId
router.delete('/:teamId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/dashboard
router.get('/:teamId/dashboard', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/analytics
router.get('/:teamId/analytics', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/settings
router.get('/:teamId/settings', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/teams/:teamId/settings
router.patch('/:teamId/settings', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/teams/:teamId/leave
router.post('/:teamId/leave', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

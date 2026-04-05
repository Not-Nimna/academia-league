const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/leagues/invitations  -- must be before /:leagueId
router.get('/invitations', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/invitations/:inviteId/accept
router.post('/invitations/:inviteId/accept', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/invitations/:inviteId/decline
router.post('/invitations/:inviteId/decline', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/invitations/accept-all
router.post('/invitations/accept-all', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/invitations/decline-all
router.post('/invitations/decline-all', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/leagues
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues
router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/leagues/:leagueId
router.get('/:leagueId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId
router.patch('/:leagueId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/leagues/:leagueId
router.delete('/:leagueId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/leagues/:leagueId/config
router.get('/:leagueId/config', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/config
router.patch('/:leagueId/config', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

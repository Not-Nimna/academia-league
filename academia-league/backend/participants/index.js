const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/leagues/:leagueId/participants
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/participants/invite
router.post('/invite', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/leagues/:leagueId/participants/:participantId
router.get('/:participantId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId
router.patch('/:participantId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/leagues/:leagueId/participants/:participantId
router.delete('/:participantId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId/status
router.patch('/:participantId/status', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId/role
router.patch('/:participantId/role', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/leagues/:leagueId/participants/:participantId/team
router.patch('/:participantId/team', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/participants/:participantId/resend-invite
router.post('/:participantId/resend-invite', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/leagues/:leagueId/participants/:participantId/remove
router.post('/:participantId/remove', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

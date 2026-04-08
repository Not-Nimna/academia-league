const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../../middleware/auth');

// GET /api/v1/teams/:teamId/roster
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/teams/:teamId/roster
router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/roster/search  -- before /:rosterEntryId
router.get('/search', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/teams/:teamId/roster/add-player
router.post('/add-player', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/teams/:teamId/roster/:rosterEntryId
router.get('/:rosterEntryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/teams/:teamId/roster/:rosterEntryId
router.patch('/:rosterEntryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/teams/:teamId/roster/:rosterEntryId
router.delete('/:rosterEntryId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/teams/:teamId/roster/:rosterEntryId/watchlist
router.post('/:rosterEntryId/watchlist', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/teams/:teamId/roster/:rosterEntryId/watchlist
router.delete('/:rosterEntryId/watchlist', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/teams/:teamId/roster/:rosterEntryId/nudge
router.post('/:rosterEntryId/nudge', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/teams/:teamId/roster/:rosterEntryId/remove
router.delete('/:rosterEntryId/remove', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/submissions
// GET /api/v1/teams/:teamId/submissions
// GET /api/v1/leagues/:leagueId/submissions
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/submissions
router.post('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/submissions/:submissionId/approve  -- before /:submissionId
router.post('/:submissionId/approve', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/submissions/:submissionId/reject
router.post('/:submissionId/reject', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/submissions/:submissionId
router.get('/:submissionId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/submissions/:submissionId
router.patch('/:submissionId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/submissions/:submissionId
router.delete('/:submissionId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

const router = require('express').Router();
const { verifyToken } = require('../../middleware/auth');

// GET /api/v1/users/me
// GET /api/v1/profiles/me
router.get('/me', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/users/me
// PATCH /api/v1/profiles/me
router.patch('/me', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/users/me
router.delete('/me', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/profiles/me/avatar
router.post('/me/avatar', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/profiles/me/avatar
router.delete('/me/avatar', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/users/me/preferences
router.get('/me/preferences', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/users/me/preferences
router.patch('/me/preferences', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

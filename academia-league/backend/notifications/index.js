const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/notifications
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/notifications/unread-count
router.get('/unread-count', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/notifications/mark-all-read
router.patch('/mark-all-read', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/notifications/:notificationId
router.get('/:notificationId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// PATCH /api/v1/notifications/:notificationId/read
router.patch('/:notificationId/read', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/notifications/:notificationId
router.delete('/:notificationId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

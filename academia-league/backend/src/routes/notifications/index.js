const router = require('express').Router();

const pool = require('../../db');
const { verifyToken } = require('../../middleware/auth');

async function getNotificationForUser(notificationId, userId) {
  const result = await pool.query(
    'SELECT * FROM notifications WHERE id = $1 AND user_id = $2',
    [notificationId, userId]
  );
  return result.rows[0] || null;
}

// GET /api/v1/notifications
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
         FROM notifications
        WHERE user_id = $1
        ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );

    res.json({ notifications: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/notifications/unread-count
router.get('/unread-count', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*)::INTEGER AS unread_count
         FROM notifications
        WHERE user_id = $1
          AND is_read = FALSE`,
      [req.user.id]
    );

    res.json({ unreadCount: result.rows[0]?.unread_count ?? 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/notifications/mark-all-read
router.patch('/mark-all-read', verifyToken, async (req, res) => {
  try {
    await pool.query(
      `UPDATE notifications
          SET is_read = TRUE
        WHERE user_id = $1
          AND is_read = FALSE`,
      [req.user.id]
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/v1/notifications/:notificationId
router.get('/:notificationId', verifyToken, async (req, res) => {
  try {
    const notification = await getNotificationForUser(req.params.notificationId, req.user.id);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });

    res.json({ notification });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/v1/notifications/:notificationId/read
router.patch('/:notificationId/read', verifyToken, async (req, res) => {
  try {
    const notification = await getNotificationForUser(req.params.notificationId, req.user.id);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });

    const result = await pool.query(
      `UPDATE notifications
          SET is_read = TRUE
        WHERE id = $1
        RETURNING *`,
      [notification.id]
    );

    res.json({ notification: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/v1/notifications/:notificationId
router.delete('/:notificationId', verifyToken, async (req, res) => {
  try {
    const notification = await getNotificationForUser(req.params.notificationId, req.user.id);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });

    await pool.query('DELETE FROM notifications WHERE id = $1', [notification.id]);
    res.json({ message: 'Notification deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

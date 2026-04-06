const router = require('express').Router({ mergeParams: true });
const { verifyToken } = require('../middleware/auth');

// GET /api/v1/leagues/:leagueId/activity
router.get('/', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/leagues/:leagueId/activity/:activityId
router.get('/:activityId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

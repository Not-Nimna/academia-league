const router = require('express').Router();
const { verifyToken } = require('../../middleware/auth');

// POST /api/v1/files/upload
router.post('/upload', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/files/presign-upload
router.post('/presign-upload', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// POST /api/v1/files/presign-download
router.post('/presign-download', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// GET /api/v1/files/:fileId
router.get('/:fileId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

// DELETE /api/v1/files/:fileId
router.delete('/:fileId', verifyToken, (req, res) => {
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;

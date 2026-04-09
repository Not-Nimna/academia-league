const router = require('express').Router();

const { resolveCourseCodes, searchCourses } = require('../../lib/course-catalog');

router.get('/', (req, res) => {
  try {
    const rawCodes = typeof req.query.codes === 'string' ? req.query.codes : '';
    if (rawCodes.trim()) {
      const codes = rawCodes
        .split(',')
        .map((code) => code.trim())
        .filter(Boolean);

      return res.json({
        courses: resolveCourseCodes(codes),
      });
    }

    const query = typeof req.query.q === 'string' ? req.query.q : '';
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;

    return res.json({
      courses: searchCourses(query, { limit }),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not load course catalog' });
  }
});

module.exports = router;

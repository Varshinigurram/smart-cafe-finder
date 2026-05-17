const express = require('express');
const cacheService = require('../cache/cacheService');

const router = express.Router();

// GET /api/cache-stats
router.get('/', (req, res) => {
  res.json(cacheService.stats());
});

// DELETE /api/cache-stats (flush cache)
router.delete('/', (req, res) => {
  cacheService.flush();
  res.json({ success: true, message: 'Cache flushed' });
});

module.exports = router;

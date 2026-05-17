const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Favorite = require('../models/Favorite');

const router = express.Router();

// Middleware to ensure sessionId cookie
router.use((req, res, next) => {
  if (!req.cookies.sessionId) {
    const sessionId = uuidv4();
    res.cookie('sessionId', sessionId, { httpOnly: true, maxAge: 365 * 24 * 60 * 60 * 1000 });
    req.sessionId = sessionId;
  } else {
    req.sessionId = req.cookies.sessionId;
  }
  next();
});

// GET /api/favorites
router.get('/', async (req, res) => {
  try {
    const favorites = await Favorite.find({ sessionId: req.sessionId }).sort({ savedAt: -1 });
    res.json({ favorites });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});

// POST /api/favorites
router.post('/', async (req, res) => {
  try {
    const { placeId, name, vicinity, rating, photo, lat, lng, priceLevel } = req.body;
    if (!placeId) return res.status(400).json({ error: 'placeId is required' });

    const favorite = await Favorite.findOneAndUpdate(
      { sessionId: req.sessionId, placeId },
      { sessionId: req.sessionId, placeId, name, vicinity, rating, photo, lat, lng, priceLevel },
      { upsert: true, new: true }
    );
    res.json({ favorite });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save favorite' });
  }
});

// DELETE /api/favorites/:placeId
router.delete('/:placeId', async (req, res) => {
  try {
    await Favorite.deleteOne({ sessionId: req.sessionId, placeId: req.params.placeId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

module.exports = router;

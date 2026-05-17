const express = require('express');
const { v4: uuidv4 } = require('uuid');
const SavedLocation = require('../models/SavedLocation');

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

// GET /api/saved-locations
router.get('/', async (req, res) => {
  try {
    const locations = await SavedLocation.find({ sessionId: req.sessionId }).sort({ savedAt: -1 });
    res.json({ locations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch saved locations' });
  }
});

// POST /api/saved-locations
router.post('/', async (req, res) => {
  try {
    const { label, lat, lng, address, notes } = req.body;
    if (!label || lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'label, lat, and lng are required' });
    }
    const location = new SavedLocation({ sessionId: req.sessionId, label, lat, lng, address: address || '', notes: notes || '' });
    await location.save();
    res.status(201).json({ location });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to save location' });
  }
});

// PUT /api/saved-locations/:id
router.put('/:id', async (req, res) => {
  try {
    const { label, notes } = req.body;
    const location = await SavedLocation.findOneAndUpdate(
      { _id: req.params.id, sessionId: req.sessionId },
      { label, notes },
      { new: true }
    );
    if (!location) return res.status(404).json({ error: 'Location not found' });
    res.json({ location });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// DELETE /api/saved-locations/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await SavedLocation.deleteOne({ _id: req.params.id, sessionId: req.sessionId });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Location not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete location' });
  }
});

module.exports = router;

const express = require('express');
const Review = require('../models/Review');

const router = express.Router();

// GET /api/reviews/:placeId
router.get('/:placeId', async (req, res) => {
  try {
    const reviews = await Review.find({ placeId: req.params.placeId })
      .sort({ createdAt: -1 })
      .limit(20);

    const count = reviews.length;
    const avgRating =
      count > 0
        ? parseFloat(
            (reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
          )
        : null;

    res.json({ reviews, avgRating, count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// POST /api/reviews
router.post('/', async (req, res) => {
  try {
    const { placeId, cafeName, authorName, userName, userId, rating, comment, useCase } = req.body;

    if (!placeId) return res.status(400).json({ error: 'placeId is required' });
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ error: 'rating must be between 1 and 5' });
    if (!comment || !comment.trim())
      return res.status(400).json({ error: 'comment is required' });
    if (comment.length > 500)
      return res.status(400).json({ error: 'comment must be 500 characters or fewer' });

    const displayName = userName || authorName || 'Anonymous User';

    const review = new Review({
      placeId,
      cafeName,
      userId: userId || 'anonymous',
      userName: displayName,
      authorName: displayName,
      rating: parseInt(rating, 10),
      comment: comment.trim(),
      useCase: useCase || 'general',
    });

    await review.save();
    res.status(201).json({ review });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await Review.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0)
      return res.status(404).json({ error: 'Review not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

module.exports = router;

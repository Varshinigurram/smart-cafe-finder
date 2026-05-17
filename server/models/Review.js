const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  placeId: { type: String, required: true, index: true },
  userId: { type: String, default: 'anonymous' },
  userName: { type: String, default: 'Anonymous User' },
  // Legacy field support
  cafeName: String,
  authorName: { type: String, default: 'Anonymous User' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, maxlength: 500 },
  useCase: {
    type: String,
    enum: ['study', 'work', 'chill', 'general'],
    default: 'general',
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Review', reviewSchema);

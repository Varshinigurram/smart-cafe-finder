const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  placeId: { type: String, required: true },
  name: String,
  vicinity: String,
  rating: Number,
  photo: String,
  lat: Number,
  lng: Number,
  priceLevel: Number,
  savedAt: { type: Date, default: Date.now },
});

favoriteSchema.index({ sessionId: 1, placeId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);

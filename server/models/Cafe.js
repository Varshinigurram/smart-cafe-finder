const mongoose = require('mongoose');

const cafeSchema = new mongoose.Schema({
  placeId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  vicinity: String,
  lat: Number,
  lng: Number,
  rating: Number,
  userRatingsTotal: Number,
  priceLevel: Number,
  openNow: Boolean,
  photos: [String], // photo references
  types: [String],
  cachedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Cafe', cafeSchema);

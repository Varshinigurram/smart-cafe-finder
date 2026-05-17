const mongoose = require('mongoose');

const savedLocationSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  label: { type: String, required: true, maxlength: 100 },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  address: { type: String, default: '' },
  notes: { type: String, maxlength: 500, default: '' },
  savedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('SavedLocation', savedLocationSchema);

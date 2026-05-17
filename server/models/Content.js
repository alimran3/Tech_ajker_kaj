const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  title: { type: String, required: true },
  description: { type: String },
  type: { type: String, enum: ['pdf', 'video', 'ppt', 'document', 'image'], required: true },
  fileUrl: { type: String, required: true },
  week: { type: Number },
  module: { type: String },
  isPublished: { type: Boolean, default: false },
  availableFrom: { type: Date },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Content' }],
  views: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    duration: { type: Number } // in seconds
  }],
  annotations: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String },
    highlights: [{ page: Number, text: String, color: String }],
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Content', contentSchema);
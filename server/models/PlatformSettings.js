const mongoose = require('mongoose');

const platformSettingsSchema = new mongoose.Schema({
  platformName: { type: String, default: 'TeachSphere' },
  version: { type: String, default: '1.0.0' },
  allowRegistration: { type: Boolean, default: true },
  requireTeacherVerification: { type: Boolean, default: true },
  maxSectionSize: { type: Number, default: 50 },
  enableGamification: { type: Boolean, default: true },
  enableMentorMatch: { type: Boolean, default: true },
  moodCheckEnabled: { type: Boolean, default: true },
  forumEnabled: { type: Boolean, default: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('PlatformSettings', platformSettingsSchema);
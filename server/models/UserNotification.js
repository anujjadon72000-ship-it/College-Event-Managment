const mongoose = require('mongoose');

const userNotificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String },
    message: { type: String, required: true },
    sourceType: { type: String, enum: ['admin', 'organizer', 'event_approved', 'event_rejected'], required: true },
    sourceId: { type: mongoose.Schema.Types.ObjectId, required: true },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isSeen: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserNotification', userNotificationSchema);



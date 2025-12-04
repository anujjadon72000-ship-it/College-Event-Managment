const mongoose = require('mongoose');

const userInteractionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  action: {
    type: String,
    enum: ['view', 'register', 'unregister', 'share', 'like'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  sessionId: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Index for efficient querying
userInteractionSchema.index({ userId: 1, timestamp: -1 });
userInteractionSchema.index({ eventId: 1, action: 1 });

module.exports = mongoose.model('UserInteraction', userInteractionSchema);
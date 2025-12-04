const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  event: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Event', 
    required: true 
  },
  participant: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Registration', 
    required: true 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: {
    type: String,
    enum: ['present', 'absent'],
    required: true
  },
  markedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  markedAt: { 
    type: Date, 
    default: Date.now 
  }
}, { timestamps: true });

// Ensure one attendance record per participant per event
attendanceSchema.index({ event: 1, participant: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
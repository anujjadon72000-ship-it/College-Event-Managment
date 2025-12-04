const mongoose = require('mongoose');

const adminNotificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    targetRole: {
      type: String,
      enum: ["organizer", "student", "all"], // who will see this
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Admin user who created
    },
    recipients: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      seen: {
        type: Boolean,
        default: false
      }
    }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("AdminNotification", adminNotificationSchema);

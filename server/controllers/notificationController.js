// // server/controllers/notificationController.js
// import Notification from '../models/Notification.js';

// export const getNotifications = async (req, res) => {
//   try {
//     const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
//     res.json(notifications);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to fetch notifications' });
//   }
// };

// export const createNotification = async (req, res) => {
//   try {
//     const notification = new Notification({ ...req.body, user: req.user._id });
//     await notification.save();
//     res.status(201).json(notification);
//   } catch (err) {
//     res.status(400).json({ error: 'Failed to create notification' });
//   }
// };

// export const markAllAsRead = async (req, res) => {
//   try {
//     await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
//     res.json({ message: 'All notifications marked as read' });
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to update notifications' });
//   }
// };


// const Notification = require('../models/Notification');

// // ✅ Get all notifications for the logged-in user
// const getMyNotifications = async (req, res) => {
//   try {
//     const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
//     res.json(notifications);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to fetch notifications' });
//   }
// };

// // ✅ Create a new notification (manually or from other actions)
// const createNotification = async (req, res) => {
//   try {
//     const notification = new Notification({
//       ...req.body,
//       user: req.user._id
//     });
//     await notification.save();
//     res.status(201).json(notification);
//   } catch (err) {
//     res.status(400).json({ error: 'Failed to create notification' });
//   }
// };

// // ✅ Mark all notifications as read
// const markAllAsRead = async (req, res) => {
//   try {
//     await Notification.updateMany(
//       { user: req.user._id, isRead: false },
//       { $set: { isRead: true } }
//     );
//     res.json({ message: 'All notifications marked as read' });
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to update notifications' });
//   }
// };

// module.exports = {
//   getMyNotifications,
//   createNotification,
//   markAllAsRead
// };


const Notification = require('../models/Notification');
const User = require('../models/User');
const UserNotification = require('../models/UserNotification');



// GET /api/notifications
const getMyNotifications = async (req, res) => {
  try {
    // Notifications where the user is the recipient (old model)
    const notifications = await Notification
      .find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    // Notifications where the user is the creator (sent via dispatch)
    const sent = await UserNotification.find({ creatorId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    // Deduplicate by sourceId (one per sent message)
    const sentMap = new Map();
    for (const n of sent) {
      if (!sentMap.has(String(n.sourceId))) {
        sentMap.set(String(n.sourceId), { ...n, sentByMe: true });
      }
    }
    const sentDeduped = Array.from(sentMap.values());

    // Combine and sort all notifications by date
    const all = [...notifications, ...sentDeduped].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(all);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// POST /api/notifications
const createNotification = async (req, res) => {
  try {
    const { message, title } = req.body;
    const creatorUser = req.user;
    
    // All notifications created via this endpoint stay in the organizer system
    // They do NOT go to students - only organizers can see organizer notifications
    const notification = new Notification({
      user: creatorUser._id,
      message: message,
      type: title ? 'general' : 'general',
      isRead: false
    });
    
    await notification.save();
    console.log(`📢 Notification created for organizer: ${creatorUser.name}`);
    
    res.status(201).json({ 
      success: true, 
      message: 'Notification created successfully',
      notification 
    });
  } catch (err) {
    console.error('❌ Error creating notification:', err);
    res.status(400).json({ error: 'Failed to create notification' });
  }
};

// PUT /api/notifications/mark-all-read
const markAllAsRead = async (req, res) => {
  try {
    // Backward compatibility for old Notification model
    await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
    // New per-recipient notifications
    await UserNotification.updateMany({ recipient: req.user._id, isSeen: false }, { $set: { isSeen: true } });
    res.json({ message: 'All notifications marked as seen' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notifications' });
  }
};

// // controllers/notificationController.js

// export const getAllNotifications = async (req, res) => {
//   try {
//     const notifications = await Notification.find().sort({ createdAt: -1 });
//     res.json(notifications);
//   } catch (error) {
//     res.status(500).json({ message: "Error fetching notifications", error });
//   }
// };



// controllers/notificationController.js
// ✅ Import model

const getAllNotifications = async (req, res) => {
  try {
    console.log("📡 Fetching all organizer notifications from database...");

    // Get all notifications from the Notification model (organizer notifications)
    const notifications = await Notification.find().sort({ createdAt: -1 });

    console.log(`📋 Found ${notifications.length} organizer notifications in database`);
    console.log("📋 Sample notification:", notifications[0] || "No notifications found");

    // Add type field to distinguish from admin notifications
    const notificationsWithType = notifications.map(notification => ({
      ...notification.toObject(),
      type: 'organizer'
    }));

    res.json(notificationsWithType);
  } catch (error) {
    console.error("❌ Error fetching organizer notifications:", error);
    res.status(500).json({ message: "Error fetching notifications", error: error.message });
  }
};

// POST /api/notifications/dispatch
// Create notifications targeted by role array: ["user","organizer","admin"] or specific userIds
const mongoose = require('mongoose');

const dispatchNotification = async (req, res) => {
  try {
    const { title, message, targetRoles = [], targetUserIds = [], sourceType = 'organizer', sourceId } = req.body;

    const recipientsByRole = targetRoles.length
      ? await User.find({ role: { $in: targetRoles } }).select('_id')
      : [];

    const allRecipientIds = [
      ...new Set([
        ...recipientsByRole.map((u) => String(u._id)),
        ...targetUserIds.map(String),
      ]),
    ];

    if (allRecipientIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No recipients resolved' });
    }

    const resolvedSourceId = sourceId || new mongoose.Types.ObjectId();

    const docs = allRecipientIds.map((rid) => ({
      recipient: rid,
      title,
      message,
      sourceType,
      sourceId: resolvedSourceId,
      creatorId: req.user?._id || null,
    }));

    await UserNotification.insertMany(docs);
    res.status(201).json({ success: true, count: docs.length, sourceId: resolvedSourceId });
  } catch (error) {
    console.error('❌ Dispatch notification error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/notifications/:id/seen
const markOneSeen = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await UserNotification.findOneAndUpdate(
      { _id: id, recipient: req.user._id },
      { $set: { isSeen: true } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Notification not found' });
    res.json({ success: true, notification: updated });
  } catch (error) {
    console.error('❌ Mark seen error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/notifications/inbox
const getInbox = async (req, res) => {
  try {
    const items = await UserNotification.find({ recipient: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, notifications: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/notifications/source/:sourceType/:sourceId/recipients
// For creator dashboards to see who has seen/unseen a given notification
const getRecipientsBySource = async (req, res) => {
  try {
    const { sourceType, sourceId } = req.params;
    const filter = { sourceType, sourceId };
    const items = await UserNotification.find(filter)
      .populate('recipient', 'name email role')
      .sort({ createdAt: -1 });
    const seen = items.filter(i => i.isSeen).length;
    const unseen = items.length - seen;
    
    // Prepare detailed recipient information with seen status
    const recipientsWithStatus = items.map(item => ({
      id: item._id,
      user: item.recipient,
      seen: item.isSeen,
      seenAt: item.isSeen ? item.updatedAt : null
    }));
    
    res.json({ 
      success: true, 
      total: items.length, 
      seen, 
      unseen, 
      recipients: recipientsWithStatus 
    });
  } catch (error) {
    console.error('❌ Get recipients by source error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get count of notifications in database for debugging - supports daily filtering
 */
const getNotificationCounts = async (req, res) => {
  try {
    const Notification = require('../models/Notification');
    const AdminNotification = require('../models/AdminNotification');

    // Check if daily filter is requested
    const { daily } = req.query;
    let filter = {};
    
    if (daily === 'true') {
      // Get start and end of today
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
      
      filter = {
        createdAt: {
          $gte: startOfDay,
          $lt: endOfDay
        }
      };
    }

    const organizerCount = await Notification.countDocuments(filter);
    const adminCount = await AdminNotification.countDocuments(filter);

    console.log(`📊 Database counts${daily === 'true' ? ' (Today only)' : ''} - Organizer: ${organizerCount}, Admin: ${adminCount}`);

    res.json({
      success: true,
      counts: {
        organizer: organizerCount,
        admin: adminCount,
        total: organizerCount + adminCount
      },
      filter: daily === 'true' ? 'Today only' : 'All time'
    });
  } catch (error) {
    console.error("❌ Error getting notification counts:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};



/**
 * Get total notification count for header badge - only today's notifications
 */
const getTotalNotificationCount = async (req, res) => {
  try {
    const Notification = require('../models/Notification');
    const AdminNotification = require('../models/AdminNotification');

    // Get start and end of today
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    // Count only today's notifications
    const organizerCount = await Notification.countDocuments({
      createdAt: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    });
    
    const adminCount = await AdminNotification.countDocuments({ 
      targetRole: { $in: ["student", "all"] },
      createdAt: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    });
    
    const totalCount = organizerCount + adminCount;

    res.json({
      success: true,
      count: totalCount,
      breakdown: {
        organizer: organizerCount,
        admin: adminCount
      },
      dateFilter: `Today (${startOfDay.toDateString()})`
    });
  } catch (error) {
    console.error("❌ Error getting total notification count:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyNotifications,
  createNotification,
  markAllAsRead,
  getAllNotifications,
  getNotificationCounts,
  getTotalNotificationCount,
  // new exports
  dispatchNotification,
  markOneSeen,
  getInbox,
  getRecipientsBySource,
};

const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { getAllNotifications, getNotificationCounts, getTotalNotificationCount } = require("../controllers/notificationController");

const auth = require('../middleware/roleMiddleware');  // e.g. verifyUser

// 🚀 PUBLIC ROUTE: Get all organizer notifications (for students to see)
router.get("/all", getAllNotifications);

// 🔒 PROTECTED ROUTES: User-specific notifications (pass functions, not arrays)
router.get(
  '/my',
  auth.verifyToken,
  auth.checkRole(['user', 'admin', 'organizer']),
  notificationController.getMyNotifications
);
router.post(
  '/',
  auth.verifyToken,
  auth.checkRole(['user', 'admin', 'organizer']),
  notificationController.createNotification
);
router.put(
  '/mark-all-read',
  auth.verifyToken,
  auth.checkRole(['user', 'admin', 'organizer']),
  notificationController.markAllAsRead
);

// New inbox and seen endpoints
router.get(
  '/inbox',
  auth.verifyToken,
  auth.checkRole(['user', 'admin', 'organizer']),
  notificationController.getInbox
);
router.put(
  '/:id/seen',
  auth.verifyToken,
  auth.checkRole(['user', 'admin', 'organizer']),
  notificationController.markOneSeen
);
router.post(
  '/dispatch',
  auth.verifyToken,
  auth.checkRole(['user', 'admin', 'organizer']),
  notificationController.dispatchNotification
);

// For creators to see recipients' seen/unseen status
router.get(
  '/source/:sourceType/:sourceId/recipients',
  auth.verifyToken,
  auth.checkRole(['admin', 'organizer']),
  notificationController.getRecipientsBySource
);

// Default route for backward compatibility - returns all notifications
router.get("/", getAllNotifications);

// Debug route to check notification counts
router.get("/counts", getNotificationCounts);

// Get total notification count for header badge
router.get("/total-count", getTotalNotificationCount);

module.exports = router;
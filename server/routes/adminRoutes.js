// const express = require('express');
// const router = express.Router();

// const {loginAdmin } = require ("../controllers/adminController.js") ;
// const { getOrganizers } = require ("../controllers/adminController.js");



// router.get("/organizer-list", getOrganizers);
// router.post("/login", loginAdmin);

// module.exports = router;



const express = require('express');
const router = express.Router();

// Import middleware
const protect = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Import controllers
const adminController = require('../controllers/adminController.js');
const {createAdminNotification,getAdminNotifications,getEvents, deleteParticipant, loginAdmin ,getOrganizers ,deleteOrganizer ,getOrganizerEventCounts , getStudents , deleteStudent ,getEventCounts, getOrganizerCount,getParticipantCount , getAllParticipants, getParticipantsByEvent, getAdminNotificationsForStudents, createSampleNotifications} = adminController;

router.get("/students", getStudents);
router.delete("/students/:id", deleteStudent);
router.get("/organizer", getOrganizers);
router.post("/login", loginAdmin);
// Register admin (for setup only, remove or protect after use)
const { registerAdmin } = require('../controllers/adminController');
router.post('/register', registerAdmin);
router.delete("/organizer/:id", deleteOrganizer);
router.get("/organizer-event-counts", getOrganizerEventCounts);


// GET /api/admin/events/counts
router.get('/events/counts', getEventCounts);

// GET /api/admin/organizers/count
router.get('/organizers/count', getOrganizerCount);

// GET /api/admin/participants/count
router.get('/participants/count', getParticipantCount);

// ✅ GET all participants
router.get("/participants", getAllParticipants);

// ✅ GET participants by event
router.get("/participants/:eventId", getParticipantsByEvent);

// Delete a participant’s registration
router.delete("/participants/:id", deleteParticipant);

// GET all events or by organizer
router.get("/events", getEvents);


// Admin notifications
router.post("/notifications", protect, checkRole(['admin']), createAdminNotification);
router.get("/notifications", protect, checkRole(['admin', 'organizer']), getAdminNotifications);
router.get("/notifications/students", getAdminNotificationsForStudents);
router.put("/notifications/:id/mark-seen", protect, checkRole(['user', 'admin', 'organizer']), adminController.markNotificationSeen);
router.get("/notifications/:id/recipients", protect, checkRole(['admin']), adminController.getNotificationRecipients);

// Create sample notifications for testing
router.post("/create-sample-notifications", createSampleNotifications);


module.exports = router;

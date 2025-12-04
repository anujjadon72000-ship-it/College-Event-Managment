const express = require('express');
const router = express.Router();
const {
  getCurrentEvents,
  getEventParticipants,
  markAttendance,
  getEventAttendance,
  getOrganizerAttendanceRecords,
  getAdminAttendanceRecords, // Add this new function
  finalizeAttendance
} = require('../controllers/attendanceController');
const protect = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Test endpoint to verify authentication
router.get('/test', protect, checkRole(['organizer']), (req, res) => {
  res.json({ 
    message: 'Authentication successful', 
    user: {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role
    }
  });
});

// Get events that are currently happening
router.get('/current-events', protect, checkRole(['organizer']), getCurrentEvents);

// Get participants for a specific event
router.get('/event/:eventId/participants', protect, checkRole(['organizer']), getEventParticipants);

// Mark attendance for participants
router.post('/event/:eventId/mark', protect, checkRole(['organizer']), markAttendance);

// Get attendance records for a specific event
router.get('/event/:eventId', protect, checkRole(['organizer']), getEventAttendance);

// Get all attendance records for organizer's events
router.get('/organizer/records', protect, checkRole(['organizer']), getOrganizerAttendanceRecords);

// Get all attendance records for admin (for reports)
router.get('/admin/records', protect, checkRole(['admin']), getAdminAttendanceRecords);

// Finalize attendance for an event
router.put('/event/:eventId/finalize', protect, checkRole(['organizer']), finalizeAttendance);

module.exports = router;
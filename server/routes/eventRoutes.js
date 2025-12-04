// // server/routes/eventRoutes.js
// const express = require('express');
// const router = express.Router();
// const upload = require('../middleware/upload');
// const Event = require('../models/Event'); // Make sure the path is correct
// const {
//   createEvent,
//   getAllEvents,
//   getEventById,
//   updateEvent,
//   deleteEvent,
// } = require('../controllers/eventController');

// const protect = require('../middleware/authMiddleware');
// const { checkRole } = require('../middleware/roleMiddleware');



// //dashboard
// router.get('/', async (req, res) => {
//   try {
//     const events = await Event.find().sort({ date: -1 });
//     res.json(events);
//   } catch (err) {
//     console.error('Error fetching events:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });


// // @route   GET /api/events
// // @desc    Get all events
// // @access  Public
// router.get('/', getAllEvents);

// // @route   GET /api/events/:id
// // @desc    Get single event by ID
// // @access  Public
// router.get('/:id', getEventById);

// // @route   POST /api/events
// // @desc    Create a new event
// // @access  Admin/Organizer
// router.post('/', protect, checkRole(['admin', 'organizer']), upload.single('poster'), createEvent);

// // @route   PUT /api/events/:id
// // @desc    Update event
// // @access  Admin/Organizer
// router.put('/:id', protect, checkRole(['admin', 'organizer']), upload.single('poster'), updateEvent);

// // @route   DELETE /api/events/:id
// // @desc    Delete event
// // @access  Admin/Organizer
// router.delete('/:id', protect, checkRole(['admin', 'organizer']), deleteEvent);

// module.exports = router;





// const express = require('express');
// const router = express.Router();
// const upload = require('../middleware/upload');
// const Event = require('../models/Event');
// const {
//   createEvent,
//   getAllEvents,
//   getEventById,
//   updateEvent,
//   deleteEvent,
// } = require('../controllers/eventController');

// const protect = require('../middleware/authMiddleware');
// const { checkRole } = require('../middleware/roleMiddleware');

// // ✅ Get all events (handled in controller)
// router.get('/', getAllEvents);

// // ✅ Get single event by ID
// router.get('/:id', getEventById);

// // ✅ Create new event (Admin/Organizer only)
// router.post(
//   '/',
//   protect,
//   checkRole(['admin', 'organizer']),
//   upload.single('image'), 
//   createEvent
// );


// // ✅ Update event
// router.put(
//   '/:id',
//   protect,
//   checkRole(['admin', 'organizer']),
//   upload.single('poster'),
//   updateEvent
// );

// // ✅ Delete event
// router.delete(
//   '/:id',
//   protect,
//   checkRole(['admin', 'organizer']),
//   deleteEvent
// );

// module.exports = router;



// const express = require('express');
// const router = express.Router();
// const upload = require('../middleware/upload');
// const {
//   createEvent,
//   getAllEvents,
//   getEventById,
//   updateEvent,
//   deleteEvent,
// } = require('../controllers/eventController');

// const protect = require('../middleware/authMiddleware');
// const { checkRole } = require('../middleware/roleMiddleware');

// // ✅ GET all events
// router.get('/', getAllEvents);

// //craeted by organizer (logged in)
// router.get('/my-events', protect, checkRole(['organizer', 'admin']), getEventsByCreator);


// // ✅ GET single event
// router.get('/:id', getEventById);

// // ✅ CREATE event
// router.post(
//   '/',
//   protect,
//   checkRole(['admin', 'organizer']),
//   upload.single('image'), // ✅ should match frontend
//   createEvent
// );

// // ✅ UPDATE event
// router.put(
//   '/:id',
//   protect,
//   checkRole(['admin', 'organizer']),
//   upload.single('image'), // ✅ should also be 'image'
//   updateEvent
// );

// // ✅ DELETE event
// router.delete(
//   '/:id',
//   protect,
//   checkRole(['admin', 'organizer']),
//   deleteEvent
// );

// module.exports = router;




const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const eventController = require('../controllers/eventController');
const protect = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const Registration = require('../models/Registration');
const Event = require('../models/Event');

// Add logging middleware to track all requests to this router
router.use((req, res, next) => {
  console.log(`🔍 [EVENT ROUTER] ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// =====================================================
// SPECIFIC ROUTES MUST COME BEFORE PARAMETERIZED ROUTES
// =====================================================

// 🟢 PUBLIC: Get approved events only
router.get('/public', eventController.getPublicEvents);

// 🔒 ORGANIZER: Get all my events (approved/rejected/pending)
router.get('/my-all', protect, checkRole(['organizer']), eventController.getMyAllEvents);

// 🔒 ORGANIZER/ADMIN: Get events created by me
router.get('/my-events', protect, checkRole(['organizer', 'admin']), eventController.getEventsByCreator);

// 🔒 ADMIN: View pending events
router.get('/pending', protect, checkRole(['admin']), eventController.getPendingEvents);

// 🔒 ORGANIZER: Get completed events for reports
router.get('/completed', protect, checkRole(['organizer']), eventController.getCompletedEvents);

// =====================================================
// GENERAL ROUTES (MUST COME AFTER SPECIFIC ROUTES)
// =====================================================

// 🔓 PUBLIC: Get all events
router.get('/', eventController.getAllEvents);

// =====================================================
// PARAMETERIZED ROUTES (MUST BE LAST)
// =====================================================

// 🔒 ADMIN: Approve/Reject event
router.put('/:id/status', protect, checkRole(['admin']), eventController.updateEventStatus);

// 🔒 ORGANIZER: Toggle event completion status
router.put('/:id/completion', protect, checkRole(['organizer']), eventController.toggleEventCompletion);

// 🔒 ORGANIZER/ADMIN: Create event
router.post(
  '/',
  protect,
  checkRole(['organizer', 'admin']),
  upload.single('image'),
  eventController.createEvent
);

// 🔒 ORGANIZER/ADMIN: Update event
router.put(
  '/:id',
  protect,
  checkRole(['organizer', 'admin']),
  upload.single('image'),
  eventController.updateEvent
);

// 🔒 ORGANIZER/ADMIN: Delete event
router.delete(
  '/:id',
  protect,
  checkRole(['organizer', 'admin']),
  eventController.deleteEvent
);

// 🔓 PUBLIC: Get event by ID (MUST BE LAST)
router.get('/:id', eventController.getEventById);

module.exports = router;

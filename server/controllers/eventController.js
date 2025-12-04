// const Event = require('../models/Event');
// const { validateEvent } = require('../utils/validators');

// // @desc    Create a new event
// // @route   POST /api/events
// // @access  Organizer/Admin
// const createEvent = async (req, res) => {
//   try {
//     const { title, description, date, location, category } = req.body;

//     const newEvent = new Event({
//       title,
//       description,
//       date,
//       location,
//       category,
//       createdBy: req.user._id,
//       poster: req.file ? req.file.path : null, // if using multer
//     });

//     const savedEvent = await newEvent.save();
//     res.status(201).json(savedEvent);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to create event' });
//   }
// };

// // @desc    Get all events
// // @route   GET /api/events
// // @access  Public
// const getAllEvents = async (req, res) => {
//   try {
//     const events = await Event.find().populate('category', 'name').populate('createdBy', 'name role');
//     res.json(events);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to fetch events' });
//   }
// };

// // @desc    Get single event by ID
// // @route   GET /api/events/:id
// // @access  Public
// const getEventById = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id).populate('category', 'name');

//     if (!event) return res.status(404).json({ message: 'Event not found' });

//     res.json(event);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to fetch event' });
//   }
// };

// // @desc    Update event
// // @route   PUT /api/events/:id
// // @access  Organizer/Admin
// const updateEvent = async (req, res) => {
//   try {
//     const { title, description, date, location, category } = req.body;
//     const event = await Event.findById(req.params.id);

//     if (!event) return res.status(404).json({ message: 'Event not found' });

//     event.title = title || event.title;
//     event.description = description || event.description;
//     event.date = date || event.date;
//     event.location = location || event.location;
//     event.category = category || event.category;
//     if (req.file) {
//       event.poster = req.file.path;
//     }

//     const updated = await event.save();
//     res.json(updated);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to update event' });
//   }
// };

// // @desc    Delete event
// // @route   DELETE /api/events/:id
// // @access  Organizer/Admin
// const deleteEvent = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id);

//     if (!event) return res.status(404).json({ message: 'Event not found' });

//     await event.remove();
//     res.json({ message: 'Event deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to delete event' });
//   }
// };

// module.exports = {
//   createEvent,
//   getAllEvents,
//   getEventById,
//   updateEvent,
//   deleteEvent,
// };



// const Event = require('../models/Event');
// const { validateEvent } = require('../utils/validators');


// // const createEvent = async (req, res) => {
// //   const errors = validateEvent(req.body);
// //   if (errors.length > 0) {
// //     return res.status(400).json({ errors });
// //   }

// //   try {
// //     const { title, description, date, location, category } = req.body;
// //     const image = req.file ? req.file.path : null;

// //     const newEvent = new Event({
// //       title,
// //       description,
// //       date,
// //       location,
// //       category,
// //       createdBy: req.user._id,
// //       image
// //     });

// //     const savedEvent = await newEvent.save();
// //     res.status(201).json(savedEvent);
// //   } catch (error) {
// //     res.status(500).json({ message: 'Failed to create event' });
// //   }
// // };


// const createEvent = async (req, res) => {
//   const errors = validateEvent(req.body);
//   if (errors.length > 0) {
//     return res.status(400).json({ errors });
//   }

//   try {
//     const { title, description, date, time, location, category } = req.body; // ✅ time added
//     const image = req.file ? req.file.path : null;

//     const newEvent = new Event({
//       title,
//       description,
//       date,
//       time, // ✅ added
//       location,
//       category,
//       createdBy: req.user._id,
//       image
//     });

//     const savedEvent = await newEvent.save();
//     res.status(201).json(savedEvent);
//   } catch (error) {
//     console.error(error); // ✅ log for debugging
//     res.status(500).json({ message: 'Failed to create event' });
//   }
// };

// // @desc    Get all events
// // @route   GET /api/events
// // @access  Public
// const getAllEvents = async (req, res) => {
//   try {
//     const events = await Event.find()
//       .populate('category', 'name')
//       .populate('createdBy', 'name role');
//     res.json(events);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to fetch events' });
//   }
// };

// // @desc    Get single event by ID
// // @route   GET /api/events/:id
// // @access  Public
// const getEventById = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id).populate('category', 'name');

//     if (!event) return res.status(404).json({ message: 'Event not found' });

//     res.json(event);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to fetch event' });
//   }
// };

// // @desc    Update event
// // @route   PUT /api/events/:id
// // @access  Organizer/Admin
// // const updateEvent = async (req, res) => {
// //   const errors = validateEvent(req.body);
// //   if (errors.length > 0) {
// //     return res.status(400).json({ errors });
// //   }

// //   try {
// //     const { title, description, date, location, category } = req.body;
// //     const event = await Event.findById(req.params.id);

// //     if (!event) return res.status(404).json({ message: 'Event not found' });

// //     event.title = title;
// //     event.description = description;
// //     event.date = date;
// //     event.location = location;
// //     event.category = category;
// //     if (req.file) {
// //       event.image = req.file.path;
// //     }
// //     console.log('Received file:', req.file);

// //     const updated = await event.save();
// //     res.json(updated);
// //   } catch (error) {
// //     res.status(500).json({ message: 'Failed to update event' });
// //   }
// // };

// const updateEvent = async (req, res) => {
//   const errors = validateEvent(req.body);
//   if (errors.length > 0) {
//     return res.status(400).json({ errors });
//   }

//   try {
//     const { title, description, date, time, location, category } = req.body;

//     const event = await Event.findById(req.params.id);
//     if (!event) return res.status(404).json({ message: 'Event not found' });

//     event.title = title;
//     event.description = description;
//     event.date = date;
//     event.time = time; // ✅ added
//     event.location = location;
//     event.category = category;
//     if (req.file) {
//       event.image = req.file.path;
//     }

//     const updated = await event.save();
//     res.json(updated);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Failed to update event' });
//   }
// };


// // @desc    Delete event
// // @route   DELETE /api/events/:id
// // @access  Organizer/Admin
// const deleteEvent = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id);

//     if (!event) return res.status(404).json({ message: 'Event not found' });

//     await event.remove();
//     res.json({ message: 'Event deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to delete event' });
//   }
// };

// const getEventsByCreator = async (req, res) => {
//   try {
//     const events = await Event.find({ createdBy: req.user._id })
//       .populate('category', 'name')
//       .populate('createdBy', 'name role');
//     res.json(events);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Failed to fetch your events' });
//   }
// };

// module.exports = {
//   createEvent,
//   getAllEvents,
//   getEventById,
//   updateEvent,
//   deleteEvent,
//   getEventsByCreator,
// };



const Event = require('../models/Event');
const Notification = require('../models/Notification');
const { validateEvent } = require('../utils/validators');

// ✅ Create Event
const createEvent = async (req, res) => {
  try {
    console.log('🎉 [CREATE EVENT] Request received');
    console.log('📄 [CREATE EVENT] Request body:', req.body);
    console.log('🖼️ [CREATE EVENT] Request file:', req.file);
    console.log('👤 [CREATE EVENT] User info:', {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role
    });

    // Validate required fields
    const errors = validateEvent(req.body);
    if (errors.length > 0) {
      console.error('❌ [CREATE EVENT] Validation errors:', errors);
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors 
      });
    }

    const { title, description, date, time, location, category } = req.body;
    
    // Check for missing required fields
    if (!title || !description || !date || !category || !location) {
      console.error('❌ [CREATE EVENT] Missing required fields');
      return res.status(400).json({ 
        message: 'Missing required fields',
        required: ['title', 'description', 'date', 'category', 'location']
      });
    }

    const image = req.file ? req.file.path : null;
    console.log('🖼️ [CREATE EVENT] Image path:', image);

    const newEvent = new Event({
      title,
      description,
      date,
      time,
      location,
      category,
      createdBy: req.user._id,
      image,
      status: 'pending' // Events need admin approval
    });

    console.log('📆 [CREATE EVENT] Creating event in database...');
    const savedEvent = await newEvent.save();
    console.log('✅ [CREATE EVENT] Event saved successfully:', savedEvent._id);

    // Create notification for admin
    try {
      await Notification.create({
        user: req.user._id,
        message: `New event "${title}" created and pending approval.`,
        type: 'event_created',
        eventId: savedEvent._id
      });
      console.log('🔔 [CREATE EVENT] Notification created');
    } catch (notifError) {
      console.warn('⚠️ [CREATE EVENT] Failed to create notification:', notifError.message);
    }

    res.status(201).json({
      message: 'Event created successfully and is pending approval',
      event: savedEvent
    });

  } catch (error) {
    console.error('❌ [CREATE EVENT] Database error:', error);
    res.status(500).json({ 
      message: 'Failed to create event', 
      error: error.message 
    });
  }
};

// ✅ Get All Events (Admin use)
const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate('category', 'name')
      .populate('createdBy', 'name role');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch events' });
  }
};

// ✅ Get Single Event by ID
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('category', 'name');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch event' });
  }
};







// ✅ Update Event
const updateEvent = async (req, res) => {
  const errors = validateEvent(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const { title, description, date, time, location, category } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    event.title = title;
    event.description = description;
    event.date = date;
    event.time = time;
    event.location = location;
    event.category = category;

    if (req.file) {
      event.image = req.file.path;
    }

    const updated = await event.save();
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update event' });
  }
};

// ✅ Delete Event - Simple and Clean
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Find the event
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check ownership
    if (event.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'You can only delete your own events' });
    }

    // Delete the event
    await Event.findByIdAndDelete(id);

    res.json({ 
      message: 'Event deleted successfully',
      success: true
    });

  } catch (error) {
    console.error('Delete error:', error.message);
    res.status(500).json({ 
      message: 'Server error while deleting event',
      success: false
    });
  }
};

// ✅ Organizer: Get my created events (only for dashboard)
const getEventsByCreator = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id })
      .populate('category', 'name')
      .populate('createdBy', 'name role');
    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch your events' });
  }
};

// ✅ Organizer: View ALL my events (approved, rejected, pending)
// const getMyAllEvents = async (req, res) => {
//   try {
//     const events = await Event.find({ createdBy: req.user._id });
//     res.json(events);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to fetch events' });
//   }
// };

// ✅ Organizer: View ALL my events (approved, rejected, pending)
const getMyAllEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch events' });
  }
};


// ✅ Admin: View pending events
const getPendingEvents = async (req, res) => {
  try {
    console.log('📋 Admin requesting pending events - User:', req.user?.email || req.user?.name);
    console.log('📋 User role:', req.user?.role);
    
    const events = await Event.find({ status: 'pending' })
      .populate('createdBy', 'name email');
    
    console.log('📋 Found pending events:', events.length);
    res.json(events);
  } catch (error) {
    console.error('❌ Error fetching pending events:', error);
    res.status(500).json({ message: 'Failed to fetch pending events' });
  }
};

// ✅ Admin: Approve/Reject event
const updateEventStatus = async (req, res) => {
  try {
    console.log('🔄 Admin updating event status - User:', req.user?.email || req.user?.name);
    console.log('🔄 Event ID:', req.params.id, 'Status:', req.body.status);
    
    const { status } = req.body;
    const event = await Event.findById(req.params.id).populate('createdBy');

    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (!event.createdBy) return res.status(400).json({ message: 'Event creator not found' });

    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be approved or rejected.' });
    }

    event.status = status;
    event.reviewedBy = req.user._id;
    event.reviewedAt = new Date();
    await event.save();

    console.log('✅ Event status updated successfully');

    // 🔔 Create notification for organizer
    try {
      await Notification.create({
        user: event.createdBy._id,
        message: `Your event "${event.title}" has been ${status}.`,
        type: status === 'approved' ? 'event_approved' : 'event_rejected',
        eventId: event._id
      });
      console.log(`📢 Event "${event.title}" was ${status} - notification sent to organizer`);
    } catch (notificationError) {
      console.error('❌ Error creating notification:', notificationError);
      // Don't fail the whole operation if notification creation fails
    }

    res.json({ message: `Event ${status}`, event });
  } catch (error) {
    console.error('❌ Error updating event status:', error);
    res.status(500).json({ message: 'Failed to update event status', error: error.message });
  }
};

// ✅ Organizer: Toggle event completion status
const toggleEventCompletion = async (req, res) => {
  try {
    const { id } = req.params;
    const { isCompleted } = req.body;
    const userId = req.user._id;

    const event = await Event.findById(id);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check ownership
    if (event.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'You can only modify your own events' });
    }

    // Only allow completion toggle for approved events
    if (event.status !== 'approved') {
      return res.status(400).json({ message: 'Only approved events can be marked as completed' });
    }

    event.isCompleted = isCompleted;
    await event.save();

    res.json({ 
      message: `Event marked as ${isCompleted ? 'completed' : 'not completed'}`,
      event 
    });
  } catch (error) {
    console.error('Error updating event completion:', error);
    res.status(500).json({ message: 'Failed to update event completion status' });
  }
};

// ✅ Public: Get only approved events (User)
const getPublicEvents = async (req, res) => {
  try {
    const events = await Event.find({ 
      status: 'approved' 
    }).populate('createdBy', 'name email');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch public events' });
  }
};




const getCompletedEvents = async (req, res) => {
  try {
    console.log('📈 [DB QUERY] Fetching completed events from database for user:', req.user._id);
    console.log('📈 [DB QUERY] User details:', {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role
    });

    // Query database for events created by this organizer that are specifically marked as completed
    const events = await Event.find({
      createdBy: req.user._id,
      isCompleted: true, // Only events marked as completed
      status: 'approved' // Only approved events can be considered completed
    })
    .populate('createdBy', 'name email')
    .sort({ date: -1 }); // Most recent first

    console.log('📈 [DB RESULT] Found completed events in database:', events.length);
    
    if (events.length > 0) {
      console.log('📈 [DB SAMPLE] First event details:', {
        id: events[0]._id,
        title: events[0].title,
        isCompleted: events[0].isCompleted,
        status: events[0].status
      });
    }

    // If no events found, return empty array
    if (events.length === 0) {
      console.log('📈 [DB RESULT] No completed events found for this organizer');
      return res.json([]);
    }

    // Lazily require Registration to avoid circular require at top
    const Registration = require('../models/Registration');

    console.log('📈 [DB QUERY] Fetching participant data for each event...');
    
    // Count participants for each event and return all event details
    const eventsWithDetails = await Promise.all(
      events.map(async (event) => {
        const participantCount = await Registration.countDocuments({ 
          event: event._id,
          status: 'active' // Only count active registrations
        });
        
        console.log(`📈 [DB QUERY] Event "${event.title}" has ${participantCount} participants`);
        
        // Get recent participants for preview
        const recentParticipants = await Registration.find({ 
          event: event._id,
          status: 'active'
        })
          .populate('user', 'name email')
          .sort({ createdAt: -1 })
          .limit(5);
        
        return {
          _id: event._id,
          title: event.title,
          description: event.description,
          date: event.date,
          time: event.time,
          location: event.location,
          category: event.category,
          image: event.image,
          status: event.status,
          isCompleted: event.isCompleted,
          createdBy: event.createdBy,
          createdAt: event.createdAt,
          updatedAt: event.updatedAt,
          totalParticipants: participantCount,
          recentParticipants: recentParticipants.map(reg => ({
            user: reg.user,
            registeredAt: reg.createdAt
          }))
        };
      })
    );

    const totalParticipants = eventsWithDetails.reduce((sum, event) => sum + event.totalParticipants, 0);
    
    console.log('✅ [DB RESULT] Successfully fetched real data from database:');
    console.log(`   - ${eventsWithDetails.length} completed events`);
    console.log(`   - ${totalParticipants} total participants across all events`);
    
    res.json(eventsWithDetails);
  } catch (error) {
    console.error('❌ [DB ERROR] Error fetching completed events from database:', error);
    res.status(500).json({ message: 'Server error fetching completed events from database', error: error.message });
  }
};


module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventsByCreator,
  getMyAllEvents,
  getPendingEvents,
  updateEventStatus,
  getPublicEvents,
  getCompletedEvents,
  toggleEventCompletion
};

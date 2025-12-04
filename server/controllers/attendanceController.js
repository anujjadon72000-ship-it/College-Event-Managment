const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Attendance = require('../models/Attendance');
const User = require('../models/User');

// Get events that are currently happening for the organizer
const getCurrentEvents = async (req, res) => {
  try {
    console.log('🔍 [ATTENDANCE] getCurrentEvents called');
    console.log('🔍 [ATTENDANCE] req.user:', req.user);
    console.log('🔍 [ATTENDANCE] req.user.role:', req.user?.role);
    
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    if (req.user.role !== 'organizer') {
      return res.status(403).json({ 
        message: `Access denied. Required role: organizer. Your role: ${req.user.role}` 
      });
    }
    
    const organizerId = req.user._id;
    const now = new Date();
    
    console.log('🔍 [ATTENDANCE] organizerId:', organizerId);
    
    // Get events created by this organizer that are approved
    const events = await Event.find({
      createdBy: organizerId,
      status: 'approved'
    }).sort({ date: 1 });

    // Get today's events instead of filtering by time
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    const todaysEvents = events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate >= startOfDay && eventDate < endOfDay;
    });

    // Add attendance status to each event
    const eventsWithAttendance = await Promise.all(todaysEvents.map(async (event) => {
      const attendanceRecords = await Attendance.find({ event: event._id });
      
      return {
        ...event.toObject(),
        hasAttendanceRecords: attendanceRecords.length > 0,
        attendanceFinalized: event.attendanceFinalized || false,
        attendanceCount: attendanceRecords.length
      };
    }));

    console.log('🔍 [ATTENDANCE] Found today\'s events:', eventsWithAttendance.length);
    res.json(eventsWithAttendance);
  } catch (error) {
    console.error('Error fetching current events:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get participants for a specific event
const getEventParticipants = async (req, res) => {
  try {
    const { eventId } = req.params;
    const organizerId = req.user._id;

    // Verify the event belongs to this organizer
    const event = await Event.findOne({ _id: eventId, createdBy: organizerId });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or unauthorized' });
    }

    // Get all registrations for this event with user details
    const registrations = await Registration.find({ 
      event: eventId, 
      status: 'active' 
    })
    .populate('user', 'name email')
    .sort({ createdAt: 1 });

    // Get existing attendance records for this event
    const attendanceRecords = await Attendance.find({ event: eventId });
    const attendanceMap = {};
    attendanceRecords.forEach(record => {
      attendanceMap[record.participant.toString()] = record.status;
    });

    // Add attendance status to each registration
    const participantsWithAttendance = registrations.map(registration => ({
      _id: registration._id,
      user: registration.user,
      registeredAt: registration.createdAt,
      attendance: attendanceMap[registration._id.toString()] || 'absent'
    }));

    res.json(participantsWithAttendance);
  } catch (error) {
    console.error('Error fetching event participants:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Mark attendance for participants
const markAttendance = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { attendance } = req.body; // Array of { participantId, status }
    const organizerId = req.user._id;

    // Verify the event belongs to this organizer
    const event = await Event.findOne({ _id: eventId, createdBy: organizerId });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or unauthorized' });
    }

    // Process each attendance record
    const attendancePromises = attendance.map(async ({ participantId, status }) => {
      // Get the registration to get user ID
      const registration = await Registration.findById(participantId);
      if (!registration) {
        throw new Error(`Registration not found: ${participantId}`);
      }

      // Update or create attendance record
      return await Attendance.findOneAndUpdate(
        { 
          event: eventId, 
          participant: participantId 
        },
        {
          event: eventId,
          participant: participantId,
          user: registration.user,
          status: status,
          markedBy: organizerId,
          markedAt: new Date()
        },
        { 
          upsert: true, 
          new: true 
        }
      );
    });

    await Promise.all(attendancePromises);

    res.json({ 
      message: 'Attendance marked successfully',
      count: attendance.length 
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get attendance records for a specific event
const getEventAttendance = async (req, res) => {
  try {
    const { eventId } = req.params;
    const organizerId = req.user._id;

    // Verify the event belongs to this organizer
    const event = await Event.findOne({ _id: eventId, createdBy: organizerId });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or unauthorized' });
    }

    const attendanceRecords = await Attendance.find({ event: eventId })
      .populate('user', 'name email')
      .populate('participant')
      .sort({ markedAt: -1 });

    res.json(attendanceRecords);
  } catch (error) {
    console.error('Error fetching event attendance:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all attendance records for organizer's events (for reports)
const getOrganizerAttendanceRecords = async (req, res) => {
  try {
    const organizerId = req.user._id;

    // Get all events by this organizer
    const events = await Event.find({ createdBy: organizerId });
    const eventIds = events.map(event => event._id);

    // Get attendance records for all these events
    const attendanceRecords = await Attendance.find({ 
      event: { $in: eventIds } 
    })
    .populate('event', 'title date time location')
    .populate('user', 'name email')
    .sort({ markedAt: -1 });

    // Group by event for easier processing
    const groupedRecords = {};
    attendanceRecords.forEach(record => {
      const eventId = record.event._id.toString();
      if (!groupedRecords[eventId]) {
        groupedRecords[eventId] = {
          event: record.event,
          attendanceRecords: [],
          stats: { total: 0, present: 0, absent: 0 }
        };
      }
      groupedRecords[eventId].attendanceRecords.push(record);
      groupedRecords[eventId].stats.total++;
      if (record.status === 'present') {
        groupedRecords[eventId].stats.present++;
      } else {
        groupedRecords[eventId].stats.absent++;
      }
    });

    res.json(Object.values(groupedRecords));
  } catch (error) {
    console.error('Error fetching organizer attendance records:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all attendance records for admin (for reports)
const getAdminAttendanceRecords = async (req, res) => {
  try {
    // Verify the user is an admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    // Get all events
    const events = await Event.find({});
    const eventIds = events.map(event => event._id);

    // Get attendance records for all events
    const attendanceRecords = await Attendance.find({ 
      event: { $in: eventIds } 
    })
    .populate('event', 'title date time location createdBy')
    .populate('user', 'name email')
    .populate('markedBy', 'name') // Populate organizer who marked attendance
    .sort({ markedAt: -1 });

    // Group by event for easier processing
    const groupedRecords = {};
    attendanceRecords.forEach(record => {
      const eventId = record.event._id.toString();
      if (!groupedRecords[eventId]) {
        groupedRecords[eventId] = {
          event: record.event,
          attendanceRecords: [],
          stats: { total: 0, present: 0, absent: 0 }
        };
      }
      groupedRecords[eventId].attendanceRecords.push(record);
      groupedRecords[eventId].stats.total++;
      if (record.status === 'present') {
        groupedRecords[eventId].stats.present++;
      } else {
        groupedRecords[eventId].stats.absent++;
      }
    });

    res.json(Object.values(groupedRecords));
  } catch (error) {
    console.error('Error fetching admin attendance records:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Finalize attendance for an event
const finalizeAttendance = async (req, res) => {
  try {
    const { eventId } = req.params;
    const organizerId = req.user._id;

    // Verify the event belongs to this organizer
    const event = await Event.findOne({ _id: eventId, createdBy: organizerId });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or unauthorized' });
    }

    // Check if attendance has already been finalized
    if (event.attendanceFinalized) {
      return res.status(400).json({ message: 'Attendance has already been finalized for this event' });
    }

    // Update event to mark attendance as finalized
    await Event.findByIdAndUpdate(eventId, { 
      attendanceFinalized: true,
      isCompleted: true // Also mark event as completed
    });

    res.json({ 
      message: 'Attendance finalized successfully',
      eventId: eventId
    });
  } catch (error) {
    console.error('Error finalizing attendance:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getCurrentEvents,
  getEventParticipants,
  markAttendance,
  getEventAttendance,
  getOrganizerAttendanceRecords,
  getAdminAttendanceRecords, // Add this new function
  finalizeAttendance
};
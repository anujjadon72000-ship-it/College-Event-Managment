// Register new admin (POST /api/admin/register)
const Admin = require('../models/Admin');
const registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }
    let admin = await Admin.findOne({ email });
    if (admin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }
    admin = new Admin({ name, email, password });
    await admin.save();
    res.status(201).json({ message: 'Admin registered successfully', admin: { _id: admin._id, email: admin.email } });
  } catch (err) {
    console.error('Admin registration error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
// const Admin = require("../models/Admin");
// const jwt = require("jsonwebtoken");
// const bcrypt = require("bcryptjs");

// // Generate JWT
// const generateToken = (admin) => {
//   return jwt.sign(
//     { id: admin._id, role: "admin", name: admin.name }, // include name
//     process.env.JWT_SECRET,
//     { expiresIn: "7d" }
//   );
// };


// // @desc    Register new admin
// // @route   POST /api/admin/register
// // @access  Public
// exports.registerAdmin = async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     // check required
//     if (!name || !email || !password) {
//       return res.status(400).json({ message: "Please enter all fields" });
//     }

//     // check if already exists
//     const adminExists = await Admin.findOne({ email });
//     if (adminExists) {
//       return res.status(400).json({ message: "Admin already exists" });
//     }

//     // create admin
//     const admin = await Admin.create({ name, email, password });

//     res.status(201).json({
//       _id: admin._id,
//       name: admin.name,
//       email: admin.email,
//       token: generateToken(admin._id),
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Login admin
// // @route   POST /api/admin/login
// // @access  Public
// exports.loginAdmin = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const admin = await Admin.findOne({ email });
//     if (!admin) {
//       return res.status(400).json({ message: "Invalid credentials" });
//     }

//     const isMatch = await bcrypt.compare(password, admin.password);
//     if (!isMatch) {
//       return res.status(400).json({ message: "Invalid credentials" });
//     }

//     res.json({
//       _id: admin._id,
//       name: admin.name,
//       email: admin.email,
//       token: generateToken(admin._id),
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };














// const Admin = require("../models/Admin.js") ;
// const jwt =require("jsonwebtoken") ;

// // Helper to create token
// const generateToken = (id) => {
//   return jwt.sign({ id }, process.env.JWT_SECRET || "secretkey", {
//     expiresIn: "30d",
//   });
// };

// // @desc Register new admin
// // @route POST /api/admin/register
// const registerAdmin = async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     const existingAdmin = await Admin.findOne({ email });
//     if (existingAdmin) {
//       return res.status(400).json({ message: "Admin already exists" });
//     }

//     const admin = await Admin.create({ name, email, password });

//     res.status(201).json({
//       _id: admin._id,
//       name: admin.name,
//       email: admin.email,
//       token: generateToken(admin._id),
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // @desc Login admin
// // @route POST /api/admin/login
// const loginAdmin = async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const admin = await Admin.findOne({ email });

//     if (admin && (await admin.matchPassword(password))) {
//       res.json({
//         _id: admin._id,
//         name: admin.name,
//         email: admin.email,
//         token: generateToken(admin._id),
//       });
//     } else {
//       res.status(401).json({ message: "Invalid email or password" });
//     }
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };















































const User = require("../models/User.js");
const Event = require("../models/Event.js");
const validator = require('validator');
const bcrypt = require('bcrypt');
const Registration = require("../models/Registration.js")
const AdminNotification = require("../models/AdminNotification.js");
const UserNotification = require("../models/UserNotification.js");
const mongoose = require('mongoose');

const jwt = require('jsonwebtoken');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// API for Admin Login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Admin login attempt:', email, password);
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide email and password" });
    }

    // Find admin in database
    const admin = await Admin.findOne({ email });
    console.log('Admin found:', admin ? 'Yes' : 'No');
    
    if (!admin) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // Check password using the model's matchPassword method
    const isMatch = await admin.matchPassword(password);
    console.log('Password match:', isMatch);
    
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // Generate token with admin ID
    const token = generateToken(admin._id);
    
    res.json({ 
      success: true, 
      token,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// adjust path if needed

// @desc   Get all organizers
// @route  GET /api/organizers
// @access Admin (or public, depending on your rules)
// @desc   Get all organizers
// @route  GET /api/admin/organizer
// @access Admin
const getOrganizers = async (req, res) => {
  try {
    const organizers = await User.find({ role: "organizer" }).select("-password");
    res.status(200).json(organizers);
  } catch (error) {
    console.error("Error fetching organizers:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete organizer
const deleteOrganizer = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    res.status(200).json({ message: "Organizer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete organizer" });
  }
};

// ✅ Get event counts grouped by organizer
const getOrganizerEventCounts = async (req, res) => {
  try {
    const eventCounts = await Event.aggregate([
      {
        $group: {
          _id: "$createdBy",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",               // collection name in MongoDB
          localField: "_id",
          foreignField: "_id",
          as: "organizer",
        },
      },
      { $unwind: "$organizer" },
      {
        $project: {
          _id: 1,
          count: 1,
          "organizer.name": 1,
          "organizer.email": 1,
        },
      },
    ]);

    res.status(200).json(eventCounts);
  } catch (error) {
    console.error("Error fetching event counts:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-password"); // hide password
    res.status(200).json(students);
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({ message: "Failed to fetch students" });
  }
};


// 📌 Delete student by ID
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await User.findByIdAndDelete(id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    console.error("Error deleting student:", error);
    res.status(500).json({ message: "Failed to delete student" });
  }
};

const getEventCounts = async (req, res) => {
  try {
    const total = await Event.countDocuments();
    const upcoming = await Event.countDocuments({ date: { $gte: new Date() } });
    const past = await Event.countDocuments({ date: { $lt: new Date() } });
    res.json({ total, upcoming, past });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// count all organizers (assuming role=organizer)
const getOrganizerCount = async (req, res) => {
  try {
    const count = await User.countDocuments({ role: 'organizer' });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// count all participants (i.e. total registrations)
const getParticipantCount = async (req, res) => {
  try {
    const count = await Registration.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};




// ✅ Fetch all participants (with user + event details)
const getAllParticipants = async (req, res) => {
  try {
    const participants = await Registration.find()
      .populate("user", "name email")
      .populate("event", "title date location");

    res.status(200).json(participants);
  } catch (err) {
    res.status(500).json({ message: "Error fetching participants", error: err.message });
  }
};

// ✅ Fetch participants by EventId
const getParticipantsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const participants = await Registration.find({ event: eventId })
      .populate("user", "name email")
      .populate("event", "title date location");

    res.status(200).json(participants);
  } catch (err) {
    res.status(500).json({ message: "Error fetching event participants", error: err.message });
  }
};



// delete partcipants
const deleteParticipant = async (req, res) => {
  try {
    const { id } = req.params; // id of the registration document
    const deleted = await Registration.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Registration not found" });
    }

    res.json({ message: "Participant registration deleted successfully", deletedId: id });
  } catch (err) {
    console.error("Delete registration error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// // GET /api/admin/events  ?organizerId=xxxx
// const getEvents = async (req, res) => {
//   try {
//     const { organizerId } = req.query;
//     const filter = organizerId ? { createdBy: organizerId } : {};
//     const events = await Event.find(filter).sort({ date: -1 });
//     res.json(events);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Failed to fetch events" });
//   }
// };


// GET /api/admin/events?category=Technical
const getEvents = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};   // if category param present
    const events = await Event.find(filter)
      .populate('createdBy', 'name email') // Populate organizer info
      .sort({ date: -1 });
    res.json(events);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch events" });
  }
};

// controllers/adminNotificationController.js
const createAdminNotification = async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;
    console.log('ADMIN NOTIF DEBUG: Incoming body:', req.body);

    // Get target roles based on the specified targetRole
    let targetRoles = [];
    if (targetRole === 'all') targetRoles = ['admin', 'organizer', 'student'];
    else if (targetRole === 'student') targetRoles = ['student'];
    else if (targetRole === 'organizer') targetRoles = ['organizer'];

    // Find all recipients based on target roles
    const recipients = await User.find({ role: { $in: targetRoles } }).select('_id name email role');
    console.log('ADMIN NOTIF DEBUG: Recipients found:', recipients.length, recipients.map(u => u.email));
    
    // Create recipient entries with seen status for the AdminNotification
    const recipientEntries = recipients.map(user => ({
      user: user._id,
      seen: false
    }));

    // Create the admin notification with recipients
    const notification = await AdminNotification.create({
      title,
      message,
      targetRole,
      createdBy: req.user ? req.user._id : null,
      recipients: recipientEntries
    });

    // Fan-out per-recipient UserNotification entries for seen/unseen tracking
    if (recipients.length > 0) {
      const docs = recipients.map((u) => ({
        recipient: u._id,
        title,
        message,
        sourceType: 'admin',
        sourceId: notification._id,
        creatorId: req.user ? req.user._id : null,
        isSeen: false,
      }));
      await UserNotification.insertMany(docs);
    }

    res.status(201).json({ success: true, notification });
  } catch (err) {
    console.error('ADMIN NOTIF DEBUG: Error creating notification:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};


/**
 * Get all notifications (optionally filter by targetRole)
 */
const getAdminNotifications = async (req, res) => {
  try {
    const { role } = req.query; // ?role=organizer or student
    const filter = role ? { targetRole: role } : {};

    const notifications = await AdminNotification.find(filter)
      .populate("createdBy", "name email")
      .populate("recipients.user", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Get admin notifications for students
 * @route GET /api/admin/notifications/students
 * @access Public (for students to fetch)
 */
const getAdminNotificationsForStudents = async (req, res) => {
  try {
    console.log("📡 Fetching admin notifications for students from database...");
    
    // Fetch notifications targeted for students or all users
    const notifications = await AdminNotification.find({
      targetRole: { $in: ["student", "all"] }
    })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    console.log(`📋 Found ${notifications.length} admin notifications for students`);
    console.log("📋 Sample admin notification:", notifications[0] || "No admin notifications found");

    res.status(200).json({
      success: true,
      notifications: notifications.map(notification => ({
        _id: notification._id,
        title: notification.title,
        message: notification.message,
        targetRole: notification.targetRole,
        createdAt: notification.createdAt,
        createdBy: notification.createdBy,
        type: 'admin' // Add type to distinguish from organizer notifications
      }))
    });
  } catch (err) {
    console.error('❌ Error fetching admin notifications for students:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};



/**
 * Create sample notifications for testing
 * @route POST /api/admin/create-sample-notifications
 * @access Public (for testing)
 */
const createSampleNotifications = async (req, res) => {
  try {
    // Create sample admin notifications
    const adminNotifications = [
      {
        title: "Welcome to College Event Management System",
        message: "Welcome students! We're excited to have you on our platform. Explore upcoming events and register for activities that interest you.",
        targetRole: "student"
      },
      {
        title: "System Maintenance Notice",
        message: "The system will undergo maintenance on Sunday from 2:00 AM to 4:00 AM. Please plan accordingly.",
        targetRole: "all"
      },
      {
        title: "New Event Categories Added",
        message: "We've added new event categories including Sports, Cultural, and Technical events. Check them out!",
        targetRole: "student"
      }
    ];

    const createdAdminNotifications = await AdminNotification.insertMany(adminNotifications);

    // Create sample organizer notifications
    const Notification = require('../models/Notification');

    const organizerNotifications = [
      {
        message: "Tech Fest 2024 registration is now open! Join us for an exciting day of innovation and technology."
      },
      {
        message: "Cultural Night preparations are underway. Volunteers needed for event coordination."
      },
      {
        message: "Sports Tournament schedule has been updated. Check the latest timings on the events page."
      }
    ];

    const createdOrganizerNotifications = await Notification.insertMany(organizerNotifications);

    res.status(201).json({
      success: true,
      message: "Sample notifications created successfully",
      adminNotifications: createdAdminNotifications.length,
      organizerNotifications: createdOrganizerNotifications.length
    });
  } catch (err) {
    console.error('Error creating sample notifications:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Mark a notification as seen by the current user
 * @route PUT /api/admin/notifications/:id/mark-seen
 */
const markNotificationSeen = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Update the AdminNotification model
    const notification = await AdminNotification.findOneAndUpdate(
      { _id: id, "recipients.user": userId },
      { $set: { "recipients.$.seen": true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found or user is not a recipient" });
    }

    // Also update the UserNotification model for consistency
    await UserNotification.findOneAndUpdate(
      { sourceId: id, recipient: userId, sourceType: 'admin' },
      { $set: { isSeen: true } }
    );

    res.json({ success: true, message: "Notification marked as seen" });
  } catch (error) {
    console.error('❌ Mark notification seen error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get all recipients for a specific notification with their seen status
 * @route GET /api/admin/notifications/:id/recipients
 */
const getNotificationRecipients = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await AdminNotification.findById(id)
      .populate('recipients.user', 'name email role');
    
    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }
    
    // Calculate seen/unseen counts
    const recipients = notification.recipients || [];
    const seen = recipients.filter(r => r.seen).length;
    const unseen = recipients.length - seen;
    
    res.json({ 
      success: true, 
      notification: {
        _id: notification._id,
        title: notification.title,
        message: notification.message,
        targetRole: notification.targetRole,
        createdAt: notification.createdAt
      },
      recipients: recipients,
      stats: {
        total: recipients.length,
        seen,
        unseen
      }
    });
  } catch (error) {
    console.error('❌ Get notification recipients error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { 
  getAdminNotifications, 
  createAdminNotification, 
  getEvents, 
  deleteParticipant, 
  loginAdmin, 
  getOrganizers, 
  deleteOrganizer, 
  getOrganizerEventCounts, 
  getStudents, 
  getEventCounts, 
  deleteStudent, 
  getOrganizerCount, 
  getParticipantCount, 
  getAllParticipants, 
  getParticipantsByEvent, 
  getAdminNotificationsForStudents, 
  createSampleNotifications,
  markNotificationSeen,
  getNotificationRecipients,
  registerAdmin
};

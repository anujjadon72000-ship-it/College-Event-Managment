
// const bcrypt = require('bcryptjs');
// const User = require('../models/User');

// // Controllers
// const userController = require('../controllers/userController');
// const {
//   getAllUsers,
//   updateUserRole,
//   deleteUser
// } = userController;

// // Middleware
// const protect = require('../middleware/authMiddleware');
// const { checkRole } = require('../middleware/roleMiddleware');





const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Controllers
const userController = require('../controllers/userController');
const {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getOrganizerProfile,
  updateOrganizerProfile // ✅ Import this
} = userController;

// Middleware
const protect = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const authMiddleware = require('../middleware/authMiddleware');





// GET & PUT profile routes
router.get('/profile', authMiddleware, getOrganizerProfile);
router.put('/profile', authMiddleware, updateOrganizerProfile);




// 🔹 GET all organizers
router.get('/organizers', async (req, res) => {
  try {
    const organizers = await User.find({ role: 'organizer' });
    res.json(organizers);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch organizers' });
  }
});

// 🔹 POST new organizer (Admin only)
router.post(
  '/organizers',
  protect,
  checkRole(['admin']),
  async (req, res) => {
    try {
      const { name, email, password } = req.body;

      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: 'Email already in use' });

      const hashedPassword = await bcrypt.hash(password, 10);

      const newOrganizer = new User({
        name,
        email,
        password: hashedPassword,
        role: 'organizer',
      });

      await newOrganizer.save();
      res.status(201).json({ message: 'Organizer created successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Error creating organizer' });
    }
  }
);

// 🔹 PUT update organizer (Admin only)
router.put(
  '/organizers/:id',
  protect,
  checkRole(['admin']),
  async (req, res) => {
    try {
      const { name, email, password } = req.body;

      const organizer = await User.findById(req.params.id);
      if (!organizer || organizer.role !== 'organizer') {
        return res.status(404).json({ message: 'Organizer not found' });
      }

      organizer.name = name || organizer.name;
      organizer.email = email || organizer.email;

      if (password) {
        organizer.password = await bcrypt.hash(password, 10);
      }

      await organizer.save();
      res.json({ message: 'Organizer updated successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Error updating organizer' });
    }
  }
);

// 🔹 DELETE organizer (Admin only)
router.delete(
  '/organizers/:id',
  protect,
  checkRole(['admin']),
  async (req, res) => {
    try {
      const organizer = await User.findById(req.params.id);
      if (!organizer || organizer.role !== 'organizer') {
        return res.status(404).json({ message: 'Organizer not found' });
      }

      await organizer.deleteOne();
      res.json({ message: 'Organizer deleted successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Error deleting organizer' });
    }
  }
);

// ✅ 🔹 GET organizer profile (Organizer only)
router.get(
  '/organizers/profile',
  protect,
  checkRole(['organizer']),
  getOrganizerProfile
);



router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password'); // Exclude password
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ==========================
// UPDATE User Profile
// ==========================
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      req.body,
      { new: true }
    ).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile' });
  }
});

// ==========================
// CHANGE Password
// ==========================
router.put('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Get user with password
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await User.findByIdAndUpdate(req.user.id, { password: hashedPassword });
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating password' });
  }
});


// 🔐 Admin-only routes

// ✅ GET all users
router.get('/', protect, checkRole(['admin']), getAllUsers);

// ✅ PUT update user role
router.put('/:id/role', protect, checkRole(['admin']), updateUserRole);

// ✅ DELETE user
router.delete('/:id', protect, checkRole(['admin']), deleteUser);

// Notification routes
router.put('/notifications/:id/mark-seen', protect, userController.markNotificationSeen);
router.put('/notifications/mark-all-seen', protect, userController.markAllNotificationsSeen);
module.exports = router;







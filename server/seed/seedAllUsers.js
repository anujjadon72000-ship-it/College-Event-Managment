const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const User = require('../models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/College_Event_MS')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const seedAllUsers = async () => {
  try {
    console.log('🌱 Starting to seed users...');

    // Clear existing data
    await Admin.deleteMany({});
    await User.deleteMany({});
    console.log('✅ Cleared existing users');

    // Create Admin
    const admin = new Admin({
      name: 'Super Admin',
      email: 'admin@example.com',
      password: 'admin123' // Will be hashed by pre-save hook
    });
    await admin.save();
    console.log('✅ Admin created - Email: admin@example.com, Password: admin123');

    // Create Organizer
    const organizer = new User({
      name: 'Event Organizer',
      email: 'organizer@example.com',
      password: 'organizer123', // Will be hashed by pre-save hook
      role: 'organizer'
    });
    await organizer.save();
    console.log('✅ Organizer created - Email: organizer@example.com, Password: organizer123');

    // Create Student
    const student = new User({
      name: 'John Student',
      email: 'student@example.com',
      password: 'student123', // Will be hashed by pre-save hook
      role: 'student'
    });
    await student.save();
    console.log('✅ Student created - Email: student@example.com, Password: student123');

    // Create additional test users
    const additionalUsers = [
      {
        name: 'Jane Organizer',
        email: 'jane.organizer@example.com',
        password: 'password123',
        role: 'organizer'
      },
      {
        name: 'Alice Student',
        email: 'alice.student@example.com',
        password: 'password123',
        role: 'student'
      },
      {
        name: 'Bob Student',
        email: 'bob.student@example.com',
        password: 'password123',
        role: 'student'
      }
    ];

    for (const userData of additionalUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ ${userData.role} created - Email: ${userData.email}, Password: ${userData.password}`);
    }

    console.log('\n🎉 All users seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@example.com / admin123');
    console.log('Organizer: organizer@example.com / organizer123');
    console.log('Student: student@example.com / student123');
    console.log('\nAdditional accounts:');
    console.log('Organizer: jane.organizer@example.com / password123');
    console.log('Student: alice.student@example.com / password123');
    console.log('Student: bob.student@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
};

seedAllUsers();
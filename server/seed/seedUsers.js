const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Connect to database using the same configuration as the main app
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

// Seed users
const seedUsers = async () => {
  await connectDB();
  
  try {
    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');
    
    // Create test users
    const users = [
      {
        name: 'Test Student',
        email: 'student@example.com',
        password: 'student123',
        role: 'student'
      },
      {
        name: 'Test Organizer',
        email: 'organizer@example.com',
        password: 'organizer123',
        role: 'organizer'
      },
      {
        name: 'Test Admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      }
    ];
    
    // Save all users
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      console.log(`Created ${userData.role}: ${userData.name}`);
    }
    
    console.log('All users seeded successfully!');
  } catch (error) {
    console.error('Error seeding users:', error);
  } finally {
    mongoose.disconnect();
    console.log('Disconnected from database');
  }
};

seedUsers();
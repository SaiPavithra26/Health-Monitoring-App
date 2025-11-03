require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Preferences = require('../src/models/Preferences');
const logger = require('../src/services/logger');

const seedData = async () => {
  try {
    // Connect to MongoDB
    console.log("Mongo URI:", process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('📦 Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Preferences.deleteMany({});
    logger.info('🗑️  Cleared existing data');

    // Create test users
    const users = [
      {
        name: 'Sarah Johnson',
        email: 'sarah@healthapp.com',
        password: await bcrypt.hash('password123', 12),
        age: 28,
        phone: '+1 (555) 123-4567',
        role: 'user',
      },
      {
        name: 'John Doe',
        email: 'john@healthapp.com',
        password: await bcrypt.hash('password123', 12),
        age: 35,
        phone: '+1 (555) 987-6543',
        role: 'user',
      },
      {
        name: 'Admin User',
        email: 'admin@healthapp.com',
        password: await bcrypt.hash('admin123', 12),
        age: 40,
        phone: '+1 (555) 555-5555',
        role: 'admin',
      },
    ];

    const createdUsers = await User.insertMany(users);
    logger.info(`✅ Created ${createdUsers.length} users`);

    // Create preferences for each user
    const preferences = createdUsers.map(user => ({
      userId: user._id,
      dataSharing: user.role === 'user',
      pushNotifications: true,
      emailNotifications: user.role === 'admin',
      smsNotifications: false,
      reminderFrequency: 'daily',
      preferredMetrics: ['steps', 'heartRate', 'sleep'],
      theme: 'auto',
      language: 'en',
    }));

    const createdPreferences = await Preferences.insertMany(preferences);
    logger.info(`✅ Created ${createdPreferences.length} preference sets`);

    // Display login credentials
    console.log('\n📋 Test Accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('User 1:');
    console.log('  Email: sarah@healthapp.com');
    console.log('  Password: password123');
    console.log('\nUser 2:');
    console.log('  Email: john@healthapp.com');
    console.log('  Password: password123');
    console.log('\nAdmin:');
    console.log('  Email: admin@healthapp.com');
    console.log('  Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    logger.info('🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
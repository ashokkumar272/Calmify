require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const seedUsers = [
  {
    username: 'test_patient',
    email: 'patient@calmify.com',
    password: 'password123',
    role: 'patient',
    profile: {
      firstName: 'Jane',
      lastName: 'Doe',
      age: 24,
      bio: 'Just seeking a safe space to discuss mindfulness and anxiety management.'
    }
  },
  {
    username: 'test_peer',
    email: 'peer@calmify.com',
    password: 'password123',
    role: 'peer',
    profile: {
      firstName: 'John',
      lastName: 'Smith',
      age: 28,
      bio: 'Trained volunteer peer supporter. Happy to listen and chat.'
    }
  },
  {
    username: 'test_counselor',
    email: 'counselor@calmify.com',
    password: 'password123',
    role: 'counselor',
    profile: {
      firstName: 'Sarah',
      lastName: 'Jenkins',
      age: 35,
      bio: 'Licensed mental health professional specializing in cognitive behavioral therapy.'
    }
  },
  {
    username: 'test_admin',
    email: 'admin@calmify.com',
    password: 'password123',
    role: 'admin',
    profile: {
      firstName: 'Alex',
      lastName: 'Admin',
      age: 30,
      bio: 'System administrator for the Calmify platform.'
    }
  }
];

async function seed({ uri, environment, database, users }) {
  if (environment !== 'development' ||
      !/^mongodb:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/calmify_demo$/.test(uri || '')) {
    throw new Error('Use NODE_ENV=development and a local calmify_demo database only.');
  }

  await database.connect(uri);
  try {
    for (const demo of seedUsers) {
      const existing = await users.exists({
        $or: [{ username: demo.username }, { email: demo.email }]
      });
      if (existing) {
        console.log('Skipped existing demo identity:', demo.role);
        continue;
      }
      // create runs the password hashing hook on the User model.
      await users.create(demo);
      console.log('Created demo account:', demo.role);
    }
  } finally {
    await database.disconnect();
  }
}

if (require.main === module) {
  seed({
    uri: process.env.MONGODB_URI,
    environment: process.env.NODE_ENV,
    database: mongoose,
    users: User
  }).catch(error => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { seed };

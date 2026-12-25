const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Subject = require('../models/Subject');
const SessionProof = require('../models/SessionProof');

const DEFAULT_SUBJECTS = [
  'Data Structures', 'Database Management Systems', 'Operating Systems',
  'Computer Networks', 'Full Stack Development', 'Java Programming',
  'Python Programming', 'Mathematics',
];

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log('MongoDB connected');
}

// Creates the faculty account and a starter subject list on first run.
async function createDefaults() {
  // updates the old "session is required" index in an existing database
  await SessionProof.syncIndexes();

  const email = (process.env.FACULTY_EMAIL || 'faculty@skillswap.edu').toLowerCase();
  if (!(await User.exists({ role: 'faculty' }))) {
    const password = await bcrypt.hash(process.env.FACULTY_PASSWORD || 'faculty123', 10);
    await User.create({ name: 'Faculty Admin', email, password, role: 'faculty' });
    console.log(`Faculty account created: ${email}`);
  }
  if ((await Subject.countDocuments()) === 0) {
    await Subject.insertMany(DEFAULT_SUBJECTS.map((name) => ({ name })));
  }
}

module.exports = { connectDB, createDefaults };

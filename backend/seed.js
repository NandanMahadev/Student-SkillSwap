// Optional demo data: npm run seed
require('./config/env');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB, createDefaults } = require('./config/db');
const User = require('./models/User');
const Subject = require('./models/Subject');
const TeacherProfile = require('./models/TeacherProfile');
const SessionRequest = require('./models/SessionRequest');
const Session = require('./models/Session');

async function seed() {
  await connectDB();
  await createDefaults();

  if (await User.exists({ email: 'priya@student.edu' })) {
    console.log('Demo data already exists. Nothing changed.');
    return;
  }
  const password = await bcrypt.hash('student123', 10);
  const [priya, rahul] = await User.create([
    { name: 'Priya Sharma', email: 'priya@student.edu', password, department: 'CSE', semester: 5, isTeacher: true },
    { name: 'Rahul Verma', email: 'rahul@student.edu', password, department: 'CSE', semester: 3 },
  ]);
  const subjects = await Subject.find({ name: { $in: ['Data Structures', 'Java Programming'] } }).sort('name');
  await TeacherProfile.create({
    user: priya._id,
    subjects: subjects.map((s) => s._id),
    about: 'I enjoy explaining trees and graphs with examples.',
    availability: 'Weekdays after 4 PM',
  });

  // One finished 90-minute session, ready for a photo upload
  const start = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const request = await SessionRequest.create({
    learner: rahul._id, teacher: priya._id, subject: subjects[0]._id,
    preferredDate: start, message: 'Need help with linked lists', status: 'accepted',
  });
  await Session.create({
    request: request._id, learner: rahul._id, teacher: priya._id, subject: subjects[0]._id,
    scheduledAt: start, startTime: start, endTime: new Date(start.getTime() + 90 * 60 * 1000),
    hours: 1.5, status: 'completed',
  });
  console.log('Demo accounts: priya@student.edu (teacher), rahul@student.edu (learner). Password: student123');
}

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

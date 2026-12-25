const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const sessionSchema = new mongoose.Schema(
  {
    request: { type: ObjectId, ref: 'SessionRequest', required: true, unique: true },
    learner: { type: ObjectId, ref: 'User', required: true },
    teacher: { type: ObjectId, ref: 'User', required: true },
    subject: { type: ObjectId, ref: 'Subject', required: true },
    scheduledAt: { type: Date, required: true },
    startTime: Date,
    endTime: Date,
    hours: { type: Number, default: 0 }, // filled when the session ends
    status: { type: String, enum: ['scheduled', 'ongoing', 'completed'], default: 'scheduled' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);

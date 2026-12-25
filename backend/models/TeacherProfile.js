const mongoose = require('mongoose');

const teacherProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
    about: { type: String, trim: true, maxlength: 500, default: '' },
    availability: { type: String, trim: true, maxlength: 200, default: '' },
    hourlyRate: { type: Number, min: 0, default: 200 }, // set by faculty
  },
  { timestamps: true }
);

module.exports = mongoose.model('TeacherProfile', teacherProfileSchema);

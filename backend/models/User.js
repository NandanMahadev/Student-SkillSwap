const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    email: {
      type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
    },
    password: { type: String, required: true, select: false }, // bcrypt hash
    role: { type: String, enum: ['student', 'faculty'], default: 'student' },
    isTeacher: { type: Boolean, default: false },
    department: { type: String, trim: true, default: '' },
    semester: { type: Number, min: 1, max: 8 },
    phone: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

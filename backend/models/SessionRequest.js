const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const sessionRequestSchema = new mongoose.Schema(
  {
    learner: { type: ObjectId, ref: 'User', required: true },
    teacher: { type: ObjectId, ref: 'User', required: true },
    subject: { type: ObjectId, ref: 'Subject', required: true },
    preferredDate: { type: Date, required: [true, 'Preferred date and time is required'] },
    message: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SessionRequest', sessionRequestSchema);

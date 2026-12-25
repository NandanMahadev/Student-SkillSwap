const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

// One payment record per approved session. The rate is copied at approval time.
const paymentSchema = new mongoose.Schema(
  {
    session: { type: ObjectId, ref: 'Session', required: true, unique: true },
    teacher: { type: ObjectId, ref: 'User', required: true },
    hours: { type: Number, required: true, min: 0 },
    hourlyRate: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    paidAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);

const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const sessionProofSchema = new mongoose.Schema({
  session: { type: ObjectId, ref: 'Session' }, // filled in automatically when a finished session is waiting
  teacher: { type: ObjectId, ref: 'User', required: true },
  filename: { type: String, required: true },
  filePath: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  rejectionReason: { type: String, trim: true, maxlength: 300, default: '' },
  reviewedAt: Date,
});

// One photo per session. Photos without a session are not limited.
sessionProofSchema.index(
  { session: 1 },
  { unique: true, partialFilterExpression: { session: { $type: 'objectId' } } }
);

module.exports = mongoose.model('SessionProof', sessionProofSchema);

const Session = require('../models/Session');
const SessionProof = require('../models/SessionProof');
const TeacherProfile = require('../models/TeacherProfile');
const Payment = require('../models/Payment');
const { isRealImage, removeFile } = require('../middleware/upload');
const { fail, round2 } = require('./helpers');

// The newest finished session that has no photo yet (or only a rejected one)
async function findWaitingSession(teacher) {
  const taken = await SessionProof.distinct('session', { teacher, status: { $ne: 'rejected' } });
  return Session.findOne({ teacher, status: 'completed', _id: { $nin: taken } }).sort('-endTime');
}

async function saveProof(req) {
  if (!req.file) throw fail(400, 'Choose a photograph to upload');
  if (!isRealImage(req.file.path)) throw fail(400, 'The file is not a valid JPG or PNG image');

  const data = {
    teacher: req.user._id,
    filename: req.file.filename,
    filePath: `uploads/${req.file.filename}`,
    uploadedAt: new Date(),
    status: 'pending',
    rejectionReason: '',
    reviewedAt: null,
  };

  const session = await findWaitingSession(req.user._id);
  if (!session) return SessionProof.create(data);

  const rejected = await SessionProof.findOne({ session: session._id });
  if (!rejected) return SessionProof.create({ ...data, session: session._id });

  // a rejected photo is replaced by the new one
  const oldFile = rejected.filename;
  Object.assign(rejected, data);
  await rejected.save();
  removeFile(oldFile);
  return rejected;
}

exports.upload = async (req, res) => {
  try {
    res.status(201).json(await saveProof(req));
  } catch (error) {
    if (req.file) removeFile(req.file.filename); // do not keep files we refused
    if (error.code === 11000) throw fail(400, 'Please try the upload again');
    throw error;
  }
};

exports.list = async (req, res) => {
  const filter = req.user.role === 'faculty' ? {} : { teacher: req.user._id };
  const proofs = await SessionProof.find(filter)
    .populate('teacher', 'name email')
    .populate({
      path: 'session',
      populate: [{ path: 'learner', select: 'name' }, { path: 'subject', select: 'name' }],
    })
    .sort('-uploadedAt');
  res.json(proofs);
};

async function review(id, changes) {
  const proof = await SessionProof.findOneAndUpdate(
    { _id: id, status: 'pending' },
    { ...changes, reviewedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!proof) throw fail(404, 'Pending photograph not found');
  return proof;
}

// Approving a photo that belongs to a session also creates the payment record
exports.approve = async (req, res) => {
  const proof = await review(req.params.id, { status: 'approved' });
  if (proof.session) {
    const session = await Session.findById(proof.session);
    const profile = await TeacherProfile.findOne({ user: proof.teacher });
    await Payment.create({
      session: session._id,
      teacher: proof.teacher,
      hours: session.hours,
      hourlyRate: profile.hourlyRate,
      amount: round2(session.hours * profile.hourlyRate),
    });
  }
  res.json(proof);
};

exports.reject = async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  if (!reason) throw fail(400, 'Enter a reason for rejection');
  res.json(await review(req.params.id, { status: 'rejected', rejectionReason: reason }));
};

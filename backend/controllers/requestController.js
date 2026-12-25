const SessionRequest = require('../models/SessionRequest');
const Session = require('../models/Session');
const TeacherProfile = require('../models/TeacherProfile');
const { fail } = require('./helpers');

exports.create = async (req, res) => {
  const { teacherId, subjectId, preferredDate, message } = req.body;
  const profile = await TeacherProfile.findOne({ user: teacherId });
  if (!profile) throw fail(404, 'Teacher not found');
  if (req.user._id.equals(profile.user)) throw fail(400, 'You cannot request a session with yourself');
  if (!profile.subjects.some((id) => String(id) === subjectId)) {
    throw fail(400, 'This teacher does not teach that subject');
  }
  const date = new Date(preferredDate);
  if (!preferredDate || Number.isNaN(date.getTime()) || date < new Date()) {
    throw fail(400, 'Choose a future date and time');
  }
  const duplicate = await SessionRequest.exists({
    learner: req.user._id, teacher: profile.user, subject: subjectId, status: 'pending',
  });
  if (duplicate) throw fail(400, 'You already have a pending request for this subject');

  const request = await SessionRequest.create({
    learner: req.user._id, teacher: profile.user, subject: subjectId, preferredDate: date, message,
  });
  res.status(201).json(request);
};

// ?as=teacher returns incoming requests, otherwise the requests I sent
exports.list = async (req, res) => {
  const filter = req.query.as === 'teacher' ? { teacher: req.user._id } : { learner: req.user._id };
  const requests = await SessionRequest.find(filter)
    .populate('learner teacher', 'name email department')
    .populate('subject', 'name')
    .sort('-createdAt');
  res.json(requests);
};

async function respond(req, status) {
  // only a pending request that belongs to this teacher can change
  const request = await SessionRequest.findOneAndUpdate(
    { _id: req.params.id, teacher: req.user._id, status: 'pending' },
    { status },
    { returnDocument: 'after' }
  );
  if (!request) throw fail(404, 'Pending request not found');
  return request;
}

exports.accept = async (req, res) => {
  const request = await respond(req, 'accepted');
  const session = await Session.create({
    request: request._id,
    learner: request.learner,
    teacher: request.teacher,
    subject: request.subject,
    scheduledAt: request.preferredDate,
  });
  res.json({ request, session });
};

exports.reject = async (req, res) => res.json(await respond(req, 'rejected'));

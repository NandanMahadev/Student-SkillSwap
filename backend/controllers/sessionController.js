const Session = require('../models/Session');
const SessionProof = require('../models/SessionProof');
const { fail, round2 } = require('./helpers');

// Faculty sees everything. Students see ?as=teacher or (default) ?as=learner sessions.
exports.list = async (req, res) => {
  let filter = {};
  if (req.user.role !== 'faculty') {
    filter = req.query.as === 'teacher' ? { teacher: req.user._id } : { learner: req.user._id };
  }
  const sessions = await Session.find(filter)
    .populate('learner teacher', 'name email')
    .populate('subject', 'name')
    .sort('-scheduledAt')
    .lean();
  const proofs = await SessionProof.find({ session: { $in: sessions.map((s) => s._id) } }).lean();

  res.json(sessions.map((s) => ({
    ...s,
    proof: proofs.find((p) => String(p.session) === String(s._id)) || null,
  })));
};

exports.start = async (req, res) => {
  if (await Session.exists({ teacher: req.user._id, status: 'ongoing' })) {
    throw fail(400, 'End your ongoing session before starting another');
  }
  const session = await Session.findOneAndUpdate(
    { _id: req.body.sessionId, teacher: req.user._id, status: 'scheduled' },
    { status: 'ongoing', startTime: new Date() },
    { returnDocument: 'after' }
  );
  if (!session) throw fail(404, 'Scheduled session not found');
  res.json(session);
};

exports.end = async (req, res) => {
  const session = await Session.findOne({ _id: req.params.id, teacher: req.user._id, status: 'ongoing' });
  if (!session) throw fail(404, 'Ongoing session not found');
  session.endTime = new Date();
  session.hours = round2((session.endTime - session.startTime) / (1000 * 60 * 60));
  session.status = 'completed';
  await session.save();
  res.json(session);
};

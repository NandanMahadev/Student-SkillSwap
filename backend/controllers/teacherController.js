const TeacherProfile = require('../models/TeacherProfile');
const Subject = require('../models/Subject');
const { fail } = require('./helpers');

const populated = (query) =>
  query.populate('subjects', 'name').populate('user', 'name email department semester bio');

// Students see teachers without contact details or pay rate
function publicView(profile) {
  const { _id, user, subjects, about, availability } = profile;
  return {
    _id, subjects, about, availability,
    user: { _id: user._id, name: user.name, department: user.department, semester: user.semester, bio: user.bio },
  };
}

exports.enable = async (req, res) => {
  const profile = await TeacherProfile.findOneAndUpdate(
    { user: req.user._id }, {}, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  req.user.isTeacher = true;
  await req.user.save();
  res.json({ user: req.user, profile });
};

exports.myProfile = async (req, res) => {
  res.json(await populated(TeacherProfile.findOne({ user: req.user._id })));
};

// Body: { subjects: ["Data Structures", ...], about, availability }
exports.updateSubjects = async (req, res) => {
  const { subjects, about, availability } = req.body;
  const profile = await TeacherProfile.findOne({ user: req.user._id });

  if (Array.isArray(subjects)) {
    const all = await Subject.find();
    const ids = new Map();
    for (const raw of subjects) {
      const name = String(raw).trim();
      if (!name) continue;
      // reuse an existing subject even if the capital letters differ
      let subject = all.find((s) => s.name.toLowerCase() === name.toLowerCase());
      if (!subject) {
        subject = await Subject.create({ name });
        all.push(subject);
      }
      ids.set(String(subject._id), subject._id);
    }
    profile.subjects = [...ids.values()];
  }
  if (about !== undefined) profile.about = about;
  if (availability !== undefined) profile.availability = availability;
  await profile.save();
  res.json(await populated(TeacherProfile.findById(profile._id)));
};

// ?subject=<id>&search=<text>
exports.list = async (req, res) => {
  const profiles = await populated(TeacherProfile.find());
  const isFaculty = req.user.role === 'faculty';
  const search = String(req.query.search || '').toLowerCase().trim();
  const subjectId = String(req.query.subject || '');

  const result = profiles.filter((p) => {
    if (!p.user) return false;
    if (isFaculty) return true;
    if (p.subjects.length === 0 || p.user._id.equals(req.user._id)) return false;
    if (subjectId && !p.subjects.some((s) => String(s._id) === subjectId)) return false;
    const text = [p.user.name, p.user.department, ...p.subjects.map((s) => s.name)].join(' ').toLowerCase();
    return text.includes(search);
  });

  res.json(isFaculty ? result : result.map(publicView));
};

exports.getOne = async (req, res) => {
  const profile = await populated(TeacherProfile.findById(req.params.id));
  if (!profile) throw fail(404, 'Teacher not found');
  res.json(publicView(profile));
};

// Faculty sets the hourly rate
exports.setRate = async (req, res) => {
  const rate = Number(req.body.hourlyRate);
  if (req.body.hourlyRate === '' || !Number.isFinite(rate) || rate < 0) {
    throw fail(400, 'Enter a rate of 0 or more');
  }
  const profile = await TeacherProfile.findByIdAndUpdate(
    req.params.id, { hourlyRate: rate }, { returnDocument: 'after' }
  );
  if (!profile) throw fail(404, 'Teacher not found');
  res.json(profile);
};

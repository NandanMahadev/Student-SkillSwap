const User = require('../models/User');

exports.getProfile = (req, res) => res.json(req.user);

exports.updateProfile = async (req, res) => {
  // Only these fields can be changed by the user
  for (const field of ['name', 'department', 'semester', 'phone', 'bio']) {
    if (req.body[field] !== undefined) {
      req.user[field] = req.body[field] === '' && field === 'semester' ? undefined : req.body[field];
    }
  }
  await req.user.save();
  res.json(req.user);
};

// Faculty: all registered students
exports.listUsers = async (req, res) => {
  res.json(await User.find({ role: 'student' }).sort('name'));
};

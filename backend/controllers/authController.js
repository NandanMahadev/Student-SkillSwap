const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { fail } = require('./helpers');

function sendToken(res, user, status = 200) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  const data = user.toObject();
  delete data.password;
  res.status(status).json({ token, user: data });
}

exports.register = async (req, res) => {
  const { name, email, password, department, semester } = req.body;
  if (!name || !email || !password) throw fail(400, 'Name, email and password are required');
  if (String(password).length < 6) throw fail(400, 'Password must be at least 6 characters');
  if (await User.exists({ email: String(email).toLowerCase().trim() })) {
    throw fail(400, 'This email is already registered');
  }
  // role is never taken from the request, so nobody can register as faculty
  const user = await User.create({
    name, email, department,
    semester: semester || undefined,
    password: await bcrypt.hash(String(password), 10),
  });
  sendToken(res, user, 201);
};

async function loginAs(role, req, res) {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email, role }).select('+password');
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) {
    throw fail(401, 'Invalid email or password');
  }
  sendToken(res, user);
}

exports.login = (req, res) => loginAs('student', req, res);
exports.facultyLogin = (req, res) => loginAs('faculty', req, res);

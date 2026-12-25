const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Checks the "Authorization: Bearer <token>" header and loads the user.
async function protect(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ message: 'Please log in' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Session expired, please log in again' });
  }

  req.user = await User.findById(payload.id);
  if (!req.user) return res.status(401).json({ message: 'Account not found' });
  next();
}

const allow = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ message: `Only ${role} can do this` });

const teacherOnly = (req, res, next) =>
  req.user.role === 'student' && req.user.isTeacher
    ? next()
    : res.status(403).json({ message: 'Enable teacher mode first' });

module.exports = { protect, allow, teacherOnly };

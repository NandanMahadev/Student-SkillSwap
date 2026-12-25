// All REST routes, grouped by resource.
const router = require('express').Router();
const { protect, allow, teacherOnly } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const auth = require('../controllers/authController');
const users = require('../controllers/userController');
const teachers = require('../controllers/teacherController');
const requests = require('../controllers/requestController');
const sessions = require('../controllers/sessionController');
const proofs = require('../controllers/proofController');
const payments = require('../controllers/paymentController');
const Subject = require('../models/Subject');

const student = allow('student');
const faculty = allow('faculty');

// Authentication (public)
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/faculty-login', auth.facultyLogin);

router.use(protect); // everything below needs a valid token

// Users
router.get('/users/profile', users.getProfile);
router.put('/users/profile', users.updateProfile);
router.get('/users', faculty, users.listUsers);

router.get('/subjects', async (req, res) => res.json(await Subject.find().sort('name')));

// Teachers
router.post('/teachers/enable', student, teachers.enable);
router.get('/teachers/me', teacherOnly, teachers.myProfile);
router.put('/teachers/subjects', teacherOnly, teachers.updateSubjects);
router.get('/teachers', teachers.list);
router.get('/teachers/:id', teachers.getOne);
router.put('/teachers/:id/rate', faculty, teachers.setRate);

// Teaching requests
router.post('/requests', student, requests.create);
router.get('/requests', student, requests.list);
router.put('/requests/:id/accept', teacherOnly, requests.accept);
router.put('/requests/:id/reject', teacherOnly, requests.reject);

// Sessions
router.get('/sessions', sessions.list);
router.post('/sessions/start', teacherOnly, sessions.start);
router.put('/sessions/:id/end', teacherOnly, sessions.end);

// Session photographs
router.post('/proofs/upload', teacherOnly, upload.single('photo'), proofs.upload);
router.get('/proofs', proofs.list);
router.put('/proofs/:id/approve', faculty, proofs.approve);
router.put('/proofs/:id/reject', faculty, proofs.reject);

// Payments
router.get('/payments', payments.list);
router.put('/payments/:id/mark-paid', faculty, payments.markPaid);

module.exports = router;

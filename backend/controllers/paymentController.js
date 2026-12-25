const Payment = require('../models/Payment');
const { fail, round2 } = require('./helpers');

const sum = (list, key) => round2(list.reduce((total, item) => total + item[key], 0));

// Faculty gets all payments, a teacher gets only their own, plus totals
exports.list = async (req, res) => {
  const filter = req.user.role === 'faculty' ? {} : { teacher: req.user._id };
  const payments = await Payment.find(filter)
    .populate('teacher', 'name email')
    .populate({ path: 'session', populate: { path: 'subject learner', select: 'name' } })
    .sort('-createdAt');

  res.json({
    payments,
    summary: {
      approvedHours: sum(payments, 'hours'),
      pending: sum(payments.filter((p) => p.status === 'pending'), 'amount'),
      paid: sum(payments.filter((p) => p.status === 'paid'), 'amount'),
    },
  });
};

exports.markPaid = async (req, res) => {
  const payment = await Payment.findOneAndUpdate(
    { _id: req.params.id, status: 'pending' },
    { status: 'paid', paidAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!payment) throw fail(404, 'Pending payment not found');
  res.json(payment);
};

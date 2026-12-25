// Small shared helpers used by the controllers.
const fail = (status, message) => Object.assign(new Error(message), { status });

const round2 = (n) => Math.round(n * 100) / 100;

module.exports = { fail, round2 };

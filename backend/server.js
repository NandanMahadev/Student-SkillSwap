require('./config/env');
const express = require('express');
const cors = require('cors');
const { connectDB, createDefaults } = require('./config/db');
const { UPLOAD_DIR } = require('./middleware/upload');
const routes = require('./routes');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use((req, res, next) => {
  req.body = req.body || {}; // Express 5 leaves body undefined when there is none
  next();
});
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));

// One place to turn errors into JSON responses
app.use((err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)[0].message;
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid value sent';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : err.message;
  } else if (status === 500) {
    console.error(err);
    message = 'Something went wrong on the server';
  }
  res.status(status).json({ message });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(createDefaults)
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((error) => {
    console.error('Could not start:', error.message);
    process.exit(1);
  });

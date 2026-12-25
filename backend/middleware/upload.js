const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const okExt = /\.(jpe?g|png)$/i.test(file.originalname);
    const okType = ['image/jpeg', 'image/png'].includes(file.mimetype);
    if (okExt && okType) return cb(null, true);
    cb(Object.assign(new Error('Only JPG, JPEG and PNG images are allowed'), { status: 400 }));
  },
});

// A renamed text file passes the checks above, so also look at the first bytes.
function isRealImage(filePath) {
  const buffer = Buffer.alloc(4);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, buffer, 0, 4, 0);
  fs.closeSync(fd);
  const hex = buffer.toString('hex');
  return hex.startsWith('ffd8ff') || hex === '89504e47';
}

const removeFile = (filename) => fs.rm(path.join(UPLOAD_DIR, filename), { force: true }, () => {});

module.exports = { upload, isRealImage, removeFile, UPLOAD_DIR };

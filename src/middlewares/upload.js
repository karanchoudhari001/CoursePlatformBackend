const multer = require('multer');

const storage = multer.memoryStorage();

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200MB per file

// Use a larger per-request limit since we may receive 3 files (thumb + demo + full).
// Individual file type validation is done later in the service based on field name.
const uploadCourseFiles = multer({
  storage,
  limits: { fileSize: MAX_VIDEO_BYTES },
}).fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'demoVideo', maxCount: 1 },
  { name: 'fullVideo', maxCount: 1 },
]);

function ensureFieldLimits(files) {
  if (files.thumbnail && files.thumbnail[0].size > MAX_IMAGE_BYTES) {
    throw new Error('Thumbnail must be ≤ 5MB');
  }
  if (files.demoVideo && files.demoVideo[0].size > MAX_VIDEO_BYTES) {
    throw new Error('Demo video must be ≤ 200MB');
  }
  if (files.fullVideo && files.fullVideo[0].size > MAX_VIDEO_BYTES) {
    throw new Error('Full video must be ≤ 200MB');
  }
}

module.exports = { uploadCourseFiles, ensureFieldLimits };
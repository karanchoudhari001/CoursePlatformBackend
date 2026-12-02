const Course = require('../../models/Course');
const AppError = require('../../utils/AppError');
const {
  uploadPublicImage,
  uploadPublicVideo,
  uploadPrivateVideo,
  destroyAsset,
} = require('../../integrations/cloudinary');

function slugify(input) {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function ensureUniqueSlug(baseSlug, ignoreId = null) {
  let slug = baseSlug || `course-${Date.now()}`;
  let attempt = 0;
  // Try up to 20 suffixes; unlikely to exhaust.
  while (attempt < 20) {
    const query = { slug };
    if (ignoreId) query._id = { $ne: ignoreId };
    const existing = await Course.findOne(query);
    if (!existing) return slug;
    attempt += 1;
    slug = `${baseSlug}-${attempt + 1}`;
  }
  throw new AppError('Could not generate unique slug, try a different title', 409);
}

function pickFile(files, field) {
  return files?.[field]?.[0] || null;
}

async function createCourse({ userId, payload, files }) {
  const thumbnailFile = pickFile(files, 'thumbnail');
  const demoFile = pickFile(files, 'demoVideo');
  const fullFile = pickFile(files, 'fullVideo');

  if (!thumbnailFile) throw new AppError('Thumbnail image is required', 400);
  if (!demoFile) throw new AppError('Demo video is required', 400);
  if (!fullFile) throw new AppError('Full course video is required', 400);

  if (!thumbnailFile.mimetype.startsWith('image/')) {
    throw new AppError('Thumbnail must be an image', 400);
  }
  if (!demoFile.mimetype.startsWith('video/')) {
    throw new AppError('Demo file must be a video', 400);
  }
  if (!fullFile.mimetype.startsWith('video/')) {
    throw new AppError('Full video file must be a video', 400);
  }

  const baseSlug = slugify(payload.title);
  const slug = await ensureUniqueSlug(baseSlug);

  const [thumbUpload, demoUpload, fullUpload] = await Promise.all([
    uploadPublicImage(thumbnailFile.buffer, 'courses/thumbnails'),
    uploadPublicVideo(demoFile.buffer, 'courses/demo'),
    uploadPrivateVideo(fullFile.buffer, 'courses/full'),
  ]);

  const course = await Course.create({
    title: payload.title,
    slug,
    description: payload.description,
    price: payload.price,
    category: payload.category || 'General',
    level: payload.level || 'any',
    duration: payload.duration || '',
    thumbnailUrl: thumbUpload.url,
    demoVideoUrl: demoUpload.url,
    fullVideoPublicId: fullUpload.publicId,
    isPublished: payload.isPublished !== false,
    createdBy: userId,
  });

  return course;
}

async function updateCourse({ courseId, payload, files }) {
  const course = await Course.findById(courseId).select('+fullVideoPublicId');
  if (!course) throw new AppError('Course not found', 404);

  if (payload.title && payload.title !== course.title) {
    const newSlugBase = slugify(payload.title);
    course.slug = await ensureUniqueSlug(newSlugBase, course._id);
    course.title = payload.title;
  }
  if (payload.description !== undefined) course.description = payload.description;
  if (payload.price !== undefined) course.price = payload.price;
  if (payload.category !== undefined) course.category = payload.category;
  if (payload.level !== undefined) course.level = payload.level;
  if (payload.duration !== undefined) course.duration = payload.duration;
  if (payload.isPublished !== undefined) course.isPublished = payload.isPublished;

  const thumbnailFile = pickFile(files, 'thumbnail');
  const demoFile = pickFile(files, 'demoVideo');
  const fullFile = pickFile(files, 'fullVideo');

  if (thumbnailFile) {
    if (!thumbnailFile.mimetype.startsWith('image/')) {
      throw new AppError('Thumbnail must be an image', 400);
    }
    const up = await uploadPublicImage(thumbnailFile.buffer, 'courses/thumbnails');
    course.thumbnailUrl = up.url;
  }

  if (demoFile) {
    if (!demoFile.mimetype.startsWith('video/')) {
      throw new AppError('Demo file must be a video', 400);
    }
    const up = await uploadPublicVideo(demoFile.buffer, 'courses/demo');
    course.demoVideoUrl = up.url;
  }

  if (fullFile) {
    if (!fullFile.mimetype.startsWith('video/')) {
      throw new AppError('Full video file must be a video', 400);
    }
    const oldPublicId = course.fullVideoPublicId;
    const up = await uploadPrivateVideo(fullFile.buffer, 'courses/full');
    course.fullVideoPublicId = up.publicId;
    if (oldPublicId) {
      // Best-effort cleanup; do not fail update if destroy fails.
      destroyAsset(oldPublicId, 'video', 'private').catch(() => {});
    }
  }

  await course.save();
  return course;
}

async function deleteCourse(courseId) {
  const course = await Course.findById(courseId).select('+fullVideoPublicId');
  if (!course) throw new AppError('Course not found', 404);
  await course.deleteOne();
  if (course.fullVideoPublicId) {
    destroyAsset(course.fullVideoPublicId, 'video', 'private').catch(() => {});
  }
  return { _id: course._id };
}

async function listCourses() {
  const courses = await Course.find().sort({ createdAt: -1 });
  return courses.map((c) => c.toPublicJSON());
}

async function getCourseById(courseId) {
  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course not found', 404);
  return course.toPublicJSON();
}

module.exports = {
  createCourse,
  updateCourse,
  deleteCourse,
  listCourses,
  getCourseById,
};
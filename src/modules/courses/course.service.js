const Course = require('../../models/Course');
const Purchase = require('../../models/Purchase');
const AppError = require('../../utils/AppError');
const { generateSignedVideoUrl } = require('../../integrations/cloudinary');

async function listPublishedCourses() {
  const courses = await Course.find({ isPublished: true }).sort({
    createdAt: -1,
  });
  return courses.map((c) => c.toPublicJSON());
}

async function getPublishedCourse(courseId) {
  const course = await Course.findOne({ _id: courseId, isPublished: true });
  if (!course) throw new AppError('Course not found', 404);
  return course.toPublicJSON();
}

async function getFullVideoForUser({ courseId, userId }) {
  const course = await Course.findOne({
    _id: courseId,
    isPublished: true,
  }).select('+fullVideoPublicId');

  if (!course) throw new AppError('Course not found', 404);

  const purchase = await Purchase.findOne({
    userId,
    courseId,
    status: 'success',
  });
  if (!purchase) throw new AppError('You have not purchased this course', 403);

  const url = generateSignedVideoUrl(course.fullVideoPublicId, 20 * 60);
  return {
    url,
    expiresInSeconds: 20 * 60,
    courseId: course._id,
  };
}

module.exports = {
  listPublishedCourses,
  getPublishedCourse,
  getFullVideoForUser,
};
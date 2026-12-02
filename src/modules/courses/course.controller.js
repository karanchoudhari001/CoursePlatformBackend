const asyncHandler = require('../../utils/asyncHandler');
const courseService = require('./course.service');

const listCourses = asyncHandler(async (req, res) => {
  const courses = await courseService.listPublishedCourses();
  res.json({ success: true, data: { courses } });
});

const getCourse = asyncHandler(async (req, res) => {
  const course = await courseService.getPublishedCourse(req.params.id);
  res.json({ success: true, data: { course } });
});

const getFullVideo = asyncHandler(async (req, res) => {
  const data = await courseService.getFullVideoForUser({
    courseId: req.params.id,
    userId: req.user._id,
  });
  res.json({ success: true, data });
});

module.exports = { listCourses, getCourse, getFullVideo };
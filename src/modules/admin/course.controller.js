const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const { ensureFieldLimits } = require('../../middlewares/upload');
const {
  createCourseSchema,
  updateCourseSchema,
} = require('./course.validators');
const courseService = require('./course.service');

const createCourse = asyncHandler(async (req, res) => {
  const files = req.files || {};
  try {
    ensureFieldLimits(files);
  } catch (err) {
    throw new AppError(err.message, 400);
  }

  const { error, value } = createCourseSchema.validate(req.body);
  if (error) throw new AppError(error.message, 400);

  const course = await courseService.createCourse({
    userId: req.user._id,
    payload: value,
    files,
  });

  res.status(201).json({ success: true, data: { course: course.toPublicJSON() } });
});

const updateCourse = asyncHandler(async (req, res) => {
  const files = req.files || {};
  try {
    ensureFieldLimits(files);
  } catch (err) {
    throw new AppError(err.message, 400);
  }

  const { error, value } = updateCourseSchema.validate(req.body);
  if (error) throw new AppError(error.message, 400);

  const course = await courseService.updateCourse({
    courseId: req.params.id,
    payload: value,
    files,
  });

  res.json({ success: true, data: { course: course.toPublicJSON() } });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const result = await courseService.deleteCourse(req.params.id);
  res.json({ success: true, data: result });
});

const listCourses = asyncHandler(async (req, res) => {
  const courses = await courseService.listCourses();
  res.json({ success: true, data: { courses } });
});

const getCourse = asyncHandler(async (req, res) => {
  const course = await courseService.getCourseById(req.params.id);
  res.json({ success: true, data: { course } });
});

module.exports = {
  createCourse,
  updateCourse,
  deleteCourse,
  listCourses,
  getCourse,
};
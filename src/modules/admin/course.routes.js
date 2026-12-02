const express = require('express');
const controller = require('./course.controller');
const { authenticate, requireAdmin } = require('../../middlewares/auth');
const { uploadCourseFiles } = require('../../middlewares/upload');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/', controller.listCourses);
router.get('/:id', controller.getCourse);
router.post('/', uploadCourseFiles, controller.createCourse);
router.patch('/:id', uploadCourseFiles, controller.updateCourse);
router.delete('/:id', controller.deleteCourse);

module.exports = router;
const express = require('express');
const controller = require('./course.controller');
const { authenticate } = require('../../middlewares/auth');

const router = express.Router();

router.get('/', controller.listCourses);
router.get('/:id', controller.getCourse);
router.get('/:id/full-video', authenticate, controller.getFullVideo);

module.exports = router;
const express = require('express');
const controller = require('./user.controller');
const { authenticate } = require('../../middlewares/auth');

const router = express.Router();

router.get('/me/courses', authenticate, controller.getMyCourses);

module.exports = router;
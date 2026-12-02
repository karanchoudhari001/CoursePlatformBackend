const express = require('express');
const authRoutes = require('../modules/auth/routes');
const adminCourseRoutes = require('../modules/admin/course.routes');
const adminUserRoutes = require('../modules/admin/user.routes'); // <-- Naya import
const publicCourseRoutes = require('../modules/courses/course.routes');
const paymentRoutes = require('../modules/payment/payment.routes');
const userRoutes = require('../modules/user/user.routes');
const { authenticate, requireAdmin } = require('../middlewares/auth'); // <-- import for users

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } });
});

router.use('/auth', authRoutes);
router.use('/admin/courses', adminCourseRoutes);
router.use('/admin/users', authenticate, requireAdmin, adminUserRoutes); 
router.use('/courses', publicCourseRoutes);
router.use('/payment', paymentRoutes);
router.use('/', userRoutes); // gives /api/me/courses

module.exports = router;
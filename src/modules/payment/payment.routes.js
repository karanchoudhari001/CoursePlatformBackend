const express = require('express');
const controller = require('./payment.controller');
const { authenticate } = require('../../middlewares/auth');
const { authLimiter } = require('../../middlewares/rateLimit');

const router = express.Router();

router.post('/order', authenticate, authLimiter, controller.createOrder);
router.post('/verify', authenticate, authLimiter, controller.verifyPayment);
router.post('/webhook', controller.webhook);

module.exports = router;